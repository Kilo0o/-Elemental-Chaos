// render/draw_enemies.js — unique per-enemy visuals

import { ctx, VW, VH } from '../canvas.js';
import { CAM, State }  from '../state.js';
import { projectiles } from '../enemies.js';
import { bossProjectiles } from '../bosses.js';

function inView(e) {
  return e.x+e.w>CAM.x-10 && e.x-e.w<CAM.x+VW+10 && e.y>CAM.y-10 && e.y-e.h<CAM.y+VH+10;
}

export function drawEnemies(enemies) {
  const t = Date.now() / 1000;
  for (const e of enemies) {
    if (e.state === 'dead') { _drawDeathFade(e, t); continue; }
    if (!inView(e)) continue;
    ctx.save();
    const flash = e.stunTimer > 0 ? 0.5 + 0.5*Math.sin(t*20) : 1;
    ctx.globalAlpha = (e.phased && e.state !== 'dead') ? 0.22 : flash;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(e.x, e.y+2, e.w*0.45, 4, 0, 0, Math.PI*2); ctx.fill();
    switch (e.type) {
      case 'grunt':      _drawGrunt(e, t); break;
      case 'archer':     _drawArcher(e, t); break;
      case 'beast':      _drawBeast(e, t); break;
      case 'neutral':    _drawNeutral(e, t); break;
      case 'vine':       _drawVine(e, t); break;
      case 'hawk':       _drawHawk(e, t); break;
      case 'wraith':     _drawWraith(e, t); break;
      case 'ember':      _drawEmber(e, t); break;
      case 'skeleton':   _drawSkeleton(e, t); break;
      case 'fragment':   _drawFragment(e, t); break;
      case 'corruption': _drawCorruption(e, t); break;
      case 'zombie':     _drawZombie(e, t); break;
      default:           _drawGeneric(e, t); break;
    }
    _drawNeutralAura(e, t);
    _drawNeutralTargetMark(e, t);
    _drawHPBar(e);
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  // Draw ground hazards (lava pools, arrow traps)
  for (const e of enemies) {
    if (e._lavaPool) _drawLavaPool(e._lavaPool, t);
    if (e._arrowTraps) for (const trap of e._arrowTraps) _drawArrowTrap(trap, t);
    if (e._rootTraps)  for (const trap of e._rootTraps)  _drawRootTrap(trap, t);
  }

  // Wraith decoys
  for (const e of enemies) {
    if (e._decoy && e._decoy.life > 0) _drawWraithDecoy(e._decoy, t);
  }

  // Projectiles
  const allProj = [...projectiles, ...bossProjectiles];
  for (const proj of allProj) {
    if (proj.invisible) continue;
    if (proj.isSlam) {
      ctx.fillStyle = proj.color + 'aa';
      ctx.shadowColor = proj.color; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.ellipse(proj.x, proj.y, proj.r*1.6, proj.r*0.5, 0, 0, Math.PI*2); ctx.fill();
      ctx.shadowBlur = 0;
    } else if (proj._isBone) {
      ctx.save(); ctx.translate(proj.x, proj.y); ctx.rotate(proj._spin || 0);
      ctx.fillStyle = '#a0a080'; ctx.fillRect(-7, -2, 14, 4);
      ctx.fillStyle = '#c0c0a0'; ctx.fillRect(-8, -3, 5, 6); ctx.fillRect(3, -3, 5, 6);
      ctx.restore();
    } else if (proj._isVineLash) {
      ctx.strokeStyle = '#33aa22'; ctx.lineWidth = 3; ctx.shadowColor = '#22ff44'; ctx.shadowBlur = 6;
      ctx.beginPath(); ctx.arc(proj.x, proj.y, (proj.r||5)+2, 0, Math.PI*2); ctx.stroke();
      ctx.shadowBlur = 0;
    } else if (proj._isRootSpike) {
      ctx.fillStyle = '#225511'; ctx.shadowColor = '#44cc22'; ctx.shadowBlur = 4;
      ctx.beginPath(); ctx.moveTo(proj.x, proj.y-10); ctx.lineTo(proj.x-5, proj.y+6); ctx.lineTo(proj.x+5, proj.y+6); ctx.fill();
      ctx.shadowBlur = 0;
    } else if (proj._isTelegraph) {
      // Warning circle on ground — pulses red before laser erupts
      const age = 1 - (proj.life / 82); // 0→1 as it ages
      const pulse = 0.5 + 0.5 * Math.sin(Date.now() / 80);
      const alpha = 0.35 + 0.35 * pulse;
      ctx.strokeStyle = `rgba(255,${Math.round(60 + 60*pulse)},0,${alpha})`;
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#ff3300'; ctx.shadowBlur = 14 + 8 * pulse;
      ctx.beginPath(); ctx.arc(proj.x, proj.y, proj.r, 0, Math.PI * 2); ctx.stroke();
      // Inner cross hairs
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(proj.x - proj.r * 0.6, proj.y); ctx.lineTo(proj.x + proj.r * 0.6, proj.y);
      ctx.moveTo(proj.x, proj.y - proj.r * 0.6); ctx.lineTo(proj.x, proj.y + proj.r * 0.6);
      ctx.stroke();
      ctx.shadowBlur = 0;
    } else if (proj._isLaser) {
      // Laser beam — tall thin pillar of light
      ctx.shadowColor = '#ff1133'; ctx.shadowBlur = 22;
      const grad = ctx.createLinearGradient(proj.x - proj.r*0.5, 0, proj.x + proj.r*0.5, 0);
      grad.addColorStop(0, 'rgba(255,0,40,0)');
      grad.addColorStop(0.5, `rgba(255,40,80,${0.7 + 0.3 * Math.sin(Date.now()/60)})`);
      grad.addColorStop(1, 'rgba(255,0,40,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(proj.x - proj.r * 0.5, proj.y - 600, proj.r, 600);
      ctx.shadowBlur = 0;
    } else if (!proj.fromPlayer) {
      ctx.shadowColor = proj.color; ctx.shadowBlur = 8;
      ctx.fillStyle = proj.color || '#ff8800';
      ctx.beginPath(); ctx.arc(proj.x, proj.y, proj.r || 5, 0, Math.PI*2); ctx.fill();
      ctx.shadowBlur = 0;
    } else {
      ctx.shadowColor = '#ddeeff'; ctx.shadowBlur = 14;
      ctx.fillStyle = '#ddeeff';
      ctx.beginPath(); ctx.arc(proj.x, proj.y, proj.r || 7, 0, Math.PI*2); ctx.fill();
      ctx.shadowBlur = 0;
    }
  }
}

// ── GRUNT — heavy armored soldier with kite shield ───────────────────────────
function _drawGrunt(e, t) {
  const x=e.x, y=e.y, f=e.facing;
  const bashing = e._bashWindup > 0;
  const rage = e._raging;

  // Leg armour
  ctx.fillStyle = rage ? '#7a1010' : '#4a1010';
  ctx.fillRect(x-8, y-16, 7, 16); ctx.fillRect(x+1, y-16, 7, 16);
  ctx.fillRect(x-9, y-5, 4, 5); ctx.fillRect(x+5, y-5, 4, 5); // greaves

  // Body + breastplate
  ctx.fillStyle = rage ? '#aa2222' : '#701818';
  ctx.fillRect(x-9, y-e.h+8, 18, e.h-24);
  ctx.fillStyle = rage ? '#cc3333' : '#8b2020';
  ctx.fillRect(x-8, y-e.h+12, 16, 18); // chest plate
  ctx.strokeStyle = rage ? '#ff6644' : '#aa4422'; ctx.lineWidth = 0.8;
  ctx.strokeRect(x-8, y-e.h+12, 16, 18); // plate trim

  // Pauldrons (shoulder pads)
  ctx.fillStyle = rage ? '#c02020' : '#8b2020';
  ctx.fillRect(x-13, y-e.h+9, 8, 7); ctx.fillRect(x+5, y-e.h+9, 8, 7);

  // Helmet with full visor
  ctx.fillStyle = rage ? '#8a1818' : '#601414';
  ctx.fillRect(x-8, y-e.h, 16, 12);
  ctx.fillRect(x-9, y-e.h+2, 18, 7); // brow piece
  // Visor slit (glows red)
  ctx.fillStyle = bashing ? '#ff8800' : rage ? '#ff0000' : '#ff3333';
  ctx.shadowColor = bashing ? '#ff8800' : '#ff2222'; ctx.shadowBlur = 8;
  ctx.fillRect(x-6, y-e.h+5, 12, 3);
  ctx.shadowBlur = 0;

  // Sword arm (right)
  ctx.fillStyle = '#8b2020';
  const swordAngle = bashing ? -0.6 : (rage ? Math.sin(t*8)*0.3 : 0);
  ctx.save(); ctx.translate(x+f*10, y-e.h+18); ctx.rotate(swordAngle*f);
  ctx.fillRect(0, -2, f*16, 4); // pommel
  ctx.fillStyle = '#c0c0c0'; ctx.fillRect(f*5, -1, f*18, 2); // blade
  ctx.fillStyle = bashing ? '#ff8800' : '#888'; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = bashing ? 12 : 4;
  ctx.fillRect(f*16, -4, f*8, 8); // cross-guard
  ctx.shadowBlur = 0;
  ctx.restore();

  // Shield (left arm) — kite-shield shape
  if (e.blocking || e.state==='patrol') {
    ctx.fillStyle = '#5a0c0c';
    ctx.beginPath();
    const sx=x-f*10, sy=y-e.h+14;
    ctx.moveTo(sx-f*6, sy); ctx.lineTo(sx+f*6, sy); ctx.lineTo(sx+f*7, sy+20); ctx.lineTo(sx, sy+32); ctx.lineTo(sx-f*7, sy+20); ctx.fill();
    // Shield emblem
    ctx.strokeStyle = '#aa2222'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(sx, sy+4); ctx.lineTo(sx, sy+28); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sx-f*5, sy+14); ctx.lineTo(sx+f*5, sy+14); ctx.stroke();
  }

  if (rage) {
    ctx.fillStyle = 'rgba(255,50,0,0.08)';
    ctx.beginPath(); ctx.ellipse(x, y-e.h*0.5, e.w*0.8, e.h*0.6, 0, 0, Math.PI*2); ctx.fill();
  }
}

// ── ARCHER — sniper ranger, backflips to keep distance ───────────────────────
function _drawArcher(e, t) {
  const x=e.x, y=e.y, f=e.facing;
  const airborne = !e.onGround;
  const charging = e._chargedShot > 0;

  // Cloak body — billows when airborne
  const cloakFlare = airborne ? 6 : 0;
  ctx.fillStyle = '#3a2808';
  ctx.beginPath();
  ctx.moveTo(x-9-cloakFlare, y);
  ctx.lineTo(x-11, y-e.h+9);
  ctx.lineTo(x+11, y-e.h+9);
  ctx.lineTo(x+9+cloakFlare, y);
  ctx.fill();
  // Cloak interior
  ctx.fillStyle = '#2a1c04';
  ctx.beginPath();
  ctx.moveTo(x-6, y); ctx.lineTo(x-8, y-e.h+12); ctx.lineTo(x+8, y-e.h+12); ctx.lineTo(x+6, y); ctx.fill();

  // Quiver on back
  ctx.fillStyle = '#5a3010';
  ctx.fillRect(x-f*8-3, y-e.h+12, 6, 22);
  // Arrow shafts in quiver
  ctx.strokeStyle = '#c8a020'; ctx.lineWidth = 1;
  for (let i=0;i<3;i++) {
    ctx.beginPath(); ctx.moveTo(x-f*5-i*2, y-e.h+9); ctx.lineTo(x-f*5-i*2, y-e.h+28); ctx.stroke();
  }

  // Hood
  ctx.fillStyle = '#4a3010';
  ctx.beginPath(); ctx.arc(x, y-e.h+6, 9, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = '#3a2808';
  ctx.beginPath(); ctx.arc(x+f*2, y-e.h+7, 9, 0, Math.PI); ctx.fill(); // shadow inside hood

  // Eye glow
  ctx.fillStyle = charging ? '#ffee00' : '#c8a020';
  ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = charging ? 16 : 6;
  ctx.fillRect(x+f*3, y-e.h+5, 4, 2);
  ctx.shadowBlur = 0;

  // Bow — bent when drawing
  const drawFrac = charging ? Math.min(1, e._chargedShot/60) : 0;
  const bowBend = 8 + drawFrac * 5;
  const bx = x + f*10, by = y-e.h+14;
  ctx.strokeStyle = '#7a5020'; ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(bx, by-12); ctx.quadraticCurveTo(bx+f*bowBend, by, bx, by+12); ctx.stroke();
  // String
  ctx.strokeStyle = charging ? '#ffee44' : '#c8a060'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(bx, by-12); ctx.lineTo(bx, by+12); ctx.stroke();
  // Nocked arrow
  if (charging || e.state==='attack') {
    ctx.strokeStyle = '#c8a020'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(bx-f*drawFrac*8, by); ctx.lineTo(bx+f*4, by); ctx.stroke();
    if (charging) { // arrow tip glow
      ctx.fillStyle = '#ffee00'; ctx.shadowColor='#ffee00'; ctx.shadowBlur=8;
      ctx.beginPath(); ctx.moveTo(bx+f*4, by-2); ctx.lineTo(bx+f*8, by); ctx.lineTo(bx+f*4, by+2); ctx.fill();
      ctx.shadowBlur=0;
    }
  }
}

// ── BEAST — pouncing demon, spine-ridged quadruped ───────────────────────────
function _drawBeast(e, t) {
  const x=e.x, y=e.y, f=e.facing;
  const pouncing = e._pouncing;
  const rage = e._raging;
  const run = (e.state==='chase'||pouncing) ? Math.sin(t*10)*4 : Math.sin(t*2)*1;

  // Tail
  ctx.strokeStyle = rage ? '#6a1040' : '#3a0820'; ctx.lineWidth = 5; ctx.lineCap='round';
  ctx.beginPath();
  ctx.moveTo(x-f*12, y-e.h*0.3);
  ctx.quadraticCurveTo(x-f*22, y-e.h*0.5+Math.sin(t*3)*8, x-f*18, y-e.h*0.1);
  ctx.stroke();

  // Body
  ctx.fillStyle = rage ? '#4a1030' : '#2a0820';
  ctx.beginPath(); ctx.ellipse(x, y-e.h*0.35, e.w*0.52, e.h*0.38, pouncing?-0.3:0, 0, Math.PI*2); ctx.fill();

  // Spine ridge
  ctx.fillStyle = rage ? '#7a2040' : '#4a1030';
  for (let i=0;i<5;i++) {
    const sx = x - e.w*0.3 + i*e.w*0.15, sy = y-e.h*0.68;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx+4, sy-10-i*2); ctx.lineTo(sx+8, sy); ctx.fill();
  }

  // Glowing veins
  ctx.strokeStyle = rage ? 'rgba(255,80,0,0.5)' : 'rgba(150,30,200,0.35)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x-8, y-e.h*0.25); ctx.lineTo(x+4, y-e.h*0.45); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x+6, y-e.h*0.22); ctx.lineTo(x-2, y-e.h*0.48); ctx.stroke();

  // Head — low and forward
  ctx.fillStyle = rage ? '#5a1030' : '#3a1028';
  ctx.beginPath(); ctx.ellipse(x+f*12, y-e.h*0.65+run*0.5, 11, 9, f*0.25, 0, Math.PI*2); ctx.fill();

  // Tusks
  ctx.fillStyle = '#e8e0d0';
  ctx.beginPath(); ctx.moveTo(x+f*16, y-e.h*0.6+run*0.5); ctx.lineTo(x+f*22, y-e.h*0.55+run*0.5); ctx.lineTo(x+f*17, y-e.h*0.55+run*0.5); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x+f*14, y-e.h*0.58+run*0.5); ctx.lineTo(x+f*20, y-e.h*0.68+run*0.5); ctx.lineTo(x+f*15, y-e.h*0.65+run*0.5); ctx.fill();

  // Horns
  ctx.fillStyle = rage ? '#5a1020' : '#2a0820';
  ctx.beginPath(); ctx.moveTo(x+f*8, y-e.h+run); ctx.lineTo(x+f*4, y-e.h-14+run); ctx.lineTo(x+f*12, y-e.h-2+run); ctx.fill();

  // Eyes
  const eyeCol = rage ? '#ff4400' : '#9933cc';
  ctx.fillStyle = eyeCol; ctx.shadowColor = eyeCol; ctx.shadowBlur = 12+run;
  ctx.beginPath(); ctx.arc(x+f*14, y-e.h*0.68+run*0.5, 3.5, 0, Math.PI*2); ctx.fill();
  ctx.shadowBlur = 0;

  // Claws
  ctx.fillStyle = '#1a0814';
  for (let i=0;i<3;i++) {
    ctx.beginPath(); ctx.moveTo(x-8+i*8, y); ctx.lineTo(x-10+i*8+run, y+8); ctx.lineTo(x-6+i*8, y); ctx.fill();
  }

  if (rage) {
    ctx.fillStyle = 'rgba(255,60,0,0.07)';
    ctx.beginPath(); ctx.ellipse(x, y-e.h*0.4, e.w*0.9, e.h*0.7, 0, 0, Math.PI*2); ctx.fill();
  }
}

// ── NEUTRAL SPIRIT — wispy, translucent guide ────────────────────────────────
function _drawNeutral(e, t) {
  const x=e.x, y=e.y;
  const bob = Math.sin(t*1.8)*5;
  const hostile = e.state==='neutral_hostile';
  const g=ctx.createRadialGradient(x, y-e.h*0.5+bob, 2, x, y-e.h*0.5+bob, e.w*0.65);
  g.addColorStop(0, hostile ? 'rgba(255,80,80,0.75)' : 'rgba(64,204,128,0.65)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle=g;
  ctx.beginPath(); ctx.ellipse(x, y-e.h*0.5+bob, e.w*0.65, e.h*0.55, 0, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = hostile ? '#ff5555' : '#40cc80';
  ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 14;
  ctx.beginPath(); ctx.arc(x, y-e.h*0.55+bob, 5, 0, Math.PI*2); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = (hostile ? '#ff8888' : '#60ee98') + '88'; ctx.lineWidth = 2;
  for (let i=0;i<3;i++) {
    const ang = t*1.2+i*2.1;
    ctx.beginPath(); ctx.moveTo(x, y-e.h*0.3+bob);
    ctx.quadraticCurveTo(x+Math.cos(ang)*14, y-e.h*0.1+bob, x+Math.cos(ang+1)*8, y+8+bob); ctx.stroke();
  }
  if (e.nearbyKills>0 && !e.interactable) {
    ctx.font='12px Cinzel,Georgia,serif'; ctx.textAlign='center';
    ctx.fillStyle=e.accent; ctx.fillText(`${e.nearbyKills}/5`, x, y-e.h-14+bob);
  }
}

// ── VINE — rooted thorned sentinel ───────────────────────────────────────────
function _drawVine(e, t) {
  const x=e.x, y=e.y, f=e.facing;
  const attacking = e.state==='attack';
  const sway = Math.sin(t*0.9)*5;
  const flowerOpen = attacking ? Math.min(1, (e.attackTimer > 0 ? 1 - e.attackTimer/e.attackCooldown : 0)) : 0;

  // Root feet — planted in ground
  ctx.strokeStyle='#1a4010'; ctx.lineWidth=4; ctx.lineCap='round';
  for (let i=0;i<4;i++) {
    const rx = x-12+i*8;
    ctx.beginPath(); ctx.moveTo(rx, y); ctx.quadraticCurveTo(rx+sway, y+10, rx+(i-1.5)*6, y+18); ctx.stroke();
  }

  // Body — gnarled trunk
  ctx.fillStyle='#0e2808';
  ctx.beginPath(); ctx.ellipse(x, y-e.h*0.45+sway*0.2, e.w*0.38, e.h*0.46, sway*0.025, 0, Math.PI*2); ctx.fill();
  // Bark texture lines
  ctx.strokeStyle='#1c4010'; ctx.lineWidth=1;
  ctx.beginPath(); ctx.moveTo(x-6, y-8); ctx.quadraticCurveTo(x-4, y-e.h*0.5, x-8, y-e.h*0.8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x+4, y-10); ctx.quadraticCurveTo(x+6, y-e.h*0.4, x+4, y-e.h*0.85); ctx.stroke();

  // Sap channels (glowing veins)
  ctx.strokeStyle = `rgba(60,255,80,0.35)`; ctx.lineWidth=1.5;
  ctx.beginPath(); ctx.moveTo(x, y-12); ctx.lineTo(x+2, y-e.h*0.7); ctx.stroke();

  // Vine arms — whipping when attacking
  ctx.strokeStyle='#2a7015'; ctx.lineWidth=3; ctx.lineCap='round';
  for (let arm=0;arm<2;arm++) {
    const dir = arm===0?-1:1;
    const whip = attacking ? Math.sin(t*12+arm)*18 : sway*0.5;
    ctx.beginPath(); ctx.moveTo(x+dir*4, y-e.h*0.55);
    ctx.quadraticCurveTo(x+dir*22+whip, y-e.h*0.45, x+dir*28+whip, y-e.h*0.35); ctx.stroke();
    // Thorns on arm
    ctx.strokeStyle='#44aa22'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(x+dir*18+whip*0.5, y-e.h*0.42);
    ctx.lineTo(x+dir*22+whip*0.5, y-e.h*0.5); ctx.stroke();
  }

  // Flower head — opens when attacking
  ctx.fillStyle='#0e2808';
  ctx.beginPath(); ctx.arc(x+sway*0.4, y-e.h*0.88, 9, 0, Math.PI*2); ctx.fill();
  const petalCount = 5;
  for (let p=0;p<petalCount;p++) {
    const pa = (p/petalCount)*Math.PI*2 + t*0.5;
    const pr = 7 + flowerOpen*5;
    ctx.fillStyle = `rgba(50,200,60,${0.4+flowerOpen*0.5})`;
    ctx.beginPath(); ctx.ellipse(x+sway*0.4+Math.cos(pa)*pr, y-e.h*0.88+Math.sin(pa)*pr, 4, 2.5, pa, 0, Math.PI*2); ctx.fill();
  }
  // Center eye
  ctx.fillStyle='#44cc44'; ctx.shadowColor='#44cc44'; ctx.shadowBlur=8+flowerOpen*10;
  ctx.beginPath(); ctx.arc(x+sway*0.4, y-e.h*0.88, 4, 0, Math.PI*2); ctx.fill();
  ctx.shadowBlur=0;

  // Thorn spines on body
  ctx.fillStyle='#2a7015';
  for (let i=0;i<4;i++) {
    const sx=x-9+i*6, sy=y-e.h*0.35;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx+f*10, sy-5); ctx.lineTo(sx, sy-2); ctx.fill();
  }
}

// ── HAWK — storm predator, dives and strafes ─────────────────────────────────
function _drawHawk(e, t) {
  const x=e.x, y=e.y, f=e.facing;
  const diving = e._diving;
  const flap = diving ? 0 : Math.sin(t*9)*7;
  const bankAngle = diving ? (f*0.5) : Math.sin(t*3)*0.08;

  ctx.save(); ctx.translate(x, y-e.h*0.4); ctx.rotate(bankAngle);

  // Wing membranes
  ctx.fillStyle='#0a1a2e';
  // Left wing
  ctx.beginPath();
  ctx.moveTo(-5, 0); ctx.quadraticCurveTo(-e.w*0.85, -8+flap, -e.w*0.7, 8);
  ctx.lineTo(-e.w*0.35, 4); ctx.closePath(); ctx.fill();
  // Right wing
  ctx.beginPath();
  ctx.moveTo(5, 0); ctx.quadraticCurveTo(e.w*0.85, -8+flap, e.w*0.7, 8);
  ctx.lineTo(e.w*0.35, 4); ctx.closePath(); ctx.fill();

  // Wing feather tips
  ctx.strokeStyle='#152840'; ctx.lineWidth=1;
  for (let i=0;i<4;i++) {
    const fx = -(e.w*0.35 + i*e.w*0.1);
    ctx.beginPath(); ctx.moveTo(fx, 2+flap*0.3); ctx.lineTo(fx-5, 12+flap*0.4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-fx, 2+flap*0.3); ctx.lineTo(-fx+5, 12+flap*0.4); ctx.stroke();
  }

  // Body
  ctx.fillStyle='#0d1e32';
  ctx.beginPath(); ctx.ellipse(0, 0, 8, e.h*0.28, 0, 0, Math.PI*2); ctx.fill();

  // Lightning bolt chest marking
  ctx.fillStyle='rgba(68,170,221,0.8)';
  ctx.beginPath(); ctx.moveTo(f*3, -6); ctx.lineTo(f*-1, -1); ctx.lineTo(f*3, -1); ctx.lineTo(f*-1, 5); ctx.lineTo(f*2, 0); ctx.lineTo(f*-2, 0); ctx.fill();

  // Head
  ctx.fillStyle='#08141e';
  ctx.beginPath(); ctx.ellipse(f*5, -e.h*0.3, 7, 7, f*0.2, 0, Math.PI*2); ctx.fill();

  // Beak
  ctx.fillStyle='#7aaa99';
  ctx.beginPath(); ctx.moveTo(f*10, -e.h*0.3); ctx.lineTo(f*7, -e.h*0.26); ctx.lineTo(f*10, -e.h*0.23); ctx.fill();

  // Eye
  ctx.fillStyle='#44aadd'; ctx.shadowColor='#44aadd'; ctx.shadowBlur = diving ? 18 : 8;
  ctx.beginPath(); ctx.arc(f*7, -e.h*0.32, 2.5, 0, Math.PI*2); ctx.fill();
  ctx.shadowBlur=0;

  // Talons
  ctx.fillStyle='#7aaa88';
  for(let i=0;i<3;i++) {
    ctx.beginPath(); ctx.moveTo(-4+i*4, e.h*0.28);
    ctx.lineTo(-6+i*4+(diving?-f*3:0), e.h*0.4); ctx.lineTo(-2+i*4, e.h*0.28); ctx.fill();
  }

  ctx.restore();

  if (diving) {
    ctx.fillStyle='rgba(68,170,221,0.07)';
    ctx.beginPath(); ctx.ellipse(x, y-e.h*0.4, e.w, e.h*0.6, bankAngle, 0, Math.PI*2); ctx.fill();
  }
}

// ── WRAITH — phase assassin with hollow ribs ─────────────────────────────────
function _drawWraith(e, t) {
  const x=e.x, y=e.y;
  const phased = e.phased;
  const drift = Math.sin(t*2)*4;
  const blinking = e._blinkFlash > 0;

  ctx.globalAlpha = phased ? 0.22 : (blinking ? 0.9 : (0.75 + 0.15*Math.sin(t*3)));

  // Flowing robe form
  ctx.fillStyle='#02040c';
  ctx.beginPath();
  ctx.moveTo(x-10, y+drift);
  ctx.quadraticCurveTo(x-13, y-e.h*0.28+drift, x, y-e.h*1.05+drift);
  ctx.quadraticCurveTo(x+13, y-e.h*0.28+drift, x+10, y+drift);
  ctx.quadraticCurveTo(x+5, y-6+drift, x, y-2+drift);
  ctx.quadraticCurveTo(x-5, y-6+drift, x-10, y+drift);
  ctx.fill();

  // Hollow ribcage (visible through translucent form)
  if (!phased) {
    ctx.strokeStyle = 'rgba(50,100,200,0.35)'; ctx.lineWidth = 1;
    for (let i=0;i<4;i++) {
      const ry = y-e.h*0.42+i*7+drift;
      ctx.beginPath(); ctx.moveTo(x-7, ry); ctx.quadraticCurveTo(x-10, ry+3, x-7, ry+6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x+7, ry); ctx.quadraticCurveTo(x+10, ry+3, x+7, ry+6); ctx.stroke();
    }
    // Spine
    ctx.strokeStyle='rgba(50,100,200,0.25)'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(x, y-e.h*0.4+drift); ctx.lineTo(x, y-e.h*0.75+drift); ctx.stroke();
  }

  // Spectral core
  ctx.fillStyle = phased ? '#0044aa' : '#1166ee';
  ctx.shadowColor = phased ? '#0044aa' : '#4488ff'; ctx.shadowBlur = 16;
  ctx.beginPath(); ctx.arc(x, y-e.h*0.72+drift, 5, 0, Math.PI*2); ctx.fill();
  ctx.shadowBlur = 0;

  // Crown of cold fire
  ctx.fillStyle = phased ? 'rgba(0,80,200,0.4)' : 'rgba(30,100,255,0.55)';
  for (let c=0;c<5;c++) {
    const ca = (c/5)*Math.PI*2 + t;
    const flameH = 8 + Math.sin(t*4+c)*4;
    ctx.beginPath(); ctx.moveTo(x+Math.cos(ca)*6, y-e.h+drift);
    ctx.lineTo(x+Math.cos(ca)*4, y-e.h-flameH+drift); ctx.lineTo(x+Math.cos(ca+0.5)*6, y-e.h+drift); ctx.fill();
  }

  // Eyes — cold blue flames
  ctx.fillStyle = blinking ? '#ffffff' : '#88ccff';
  ctx.shadowColor = '#aaddff'; ctx.shadowBlur = 10;
  ctx.fillRect(x-6, y-e.h*0.72+drift-1, 4, 2);
  ctx.fillRect(x+2, y-e.h*0.72+drift-1, 4, 2);
  ctx.shadowBlur = 0;

  // Trailing wisps when moving
  if (Math.abs(e.vx) > 0.5) {
    const trail = e.facing;
    ctx.strokeStyle = 'rgba(30,80,220,0.25)'; ctx.lineWidth = 2;
    for (let w=0;w<3;w++) {
      ctx.beginPath(); ctx.moveTo(x-trail*12+w*3, y-e.h*0.4+drift+w*5);
      ctx.lineTo(x-trail*26+w*3, y-e.h*0.4+drift+w*5); ctx.stroke();
    }
  }
}

// ── EMBER — lava golem with cracked stone body ────────────────────────────────
function _drawEmber(e, t) {
  const x=e.x, y=e.y;
  const heat = 0.5 + 0.5*Math.abs(Math.sin(t*3));
  const overheating = e._overheating;

  // Glow aura
  const aura = ctx.createRadialGradient(x, y-e.h*0.5, 0, x, y-e.h*0.5, e.w*0.9);
  aura.addColorStop(0, `rgba(255,100,0,${0.15+heat*0.1})`);
  aura.addColorStop(1, 'rgba(255,40,0,0)');
  ctx.fillStyle = aura;
  ctx.beginPath(); ctx.ellipse(x, y-e.h*0.5, e.w*0.9, e.h*0.75, 0, 0, Math.PI*2); ctx.fill();

  // Stone body with cracks
  ctx.fillStyle='#1a0300';
  ctx.fillRect(x-e.w/2+2, y-e.h, e.w-4, e.h);

  // Lava crack network
  ctx.strokeStyle=`rgba(255,${Math.round(60+heat*80)},0,${0.7+heat*0.3})`; ctx.lineWidth=1.8; ctx.shadowColor='#ff4400'; ctx.shadowBlur=8;
  // Main crack
  ctx.beginPath(); ctx.moveTo(x-3, y-e.h+3); ctx.lineTo(x+5, y-e.h*0.6); ctx.lineTo(x-2, y-e.h*0.35); ctx.lineTo(x+3, y-8); ctx.stroke();
  // Side cracks
  ctx.beginPath(); ctx.moveTo(x+5, y-e.h*0.6); ctx.lineTo(x+e.w/2-2, y-e.h*0.55); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x-2, y-e.h*0.35); ctx.lineTo(x-e.w/2+2, y-e.h*0.3); ctx.stroke();
  ctx.shadowBlur=0;

  // Magma core — visible through chest gap
  ctx.fillStyle=`rgba(255,${Math.round(120+heat*60)},0,${0.6+heat*0.3})`;
  ctx.shadowColor='#ff6600'; ctx.shadowBlur=14*heat;
  ctx.beginPath(); ctx.ellipse(x, y-e.h*0.5, 7, 9, 0, 0, Math.PI*2); ctx.fill();
  ctx.shadowBlur=0;

  // Shoulder lava vents
  ctx.fillStyle='#ff4400'; ctx.shadowColor='#ff4400'; ctx.shadowBlur=8;
  const ventFlame = 6 + heat*8;
  ctx.beginPath(); ctx.moveTo(x-e.w/2+3, y-e.h+2); ctx.lineTo(x-e.w/2+7, y-e.h-ventFlame); ctx.lineTo(x-e.w/2+11, y-e.h+2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x+e.w/2-11, y-e.h+2); ctx.lineTo(x+e.w/2-7, y-e.h-ventFlame); ctx.lineTo(x+e.w/2-3, y-e.h+2); ctx.fill();
  ctx.shadowBlur=0;

  // Head flame crown
  const fh = 12+8*heat;
  ctx.fillStyle='#ff7700'; ctx.shadowColor='#ff4400'; ctx.shadowBlur=16;
  ctx.beginPath(); ctx.moveTo(x-8, y-e.h); ctx.lineTo(x-2, y-e.h-fh*0.8); ctx.lineTo(x, y-e.h-fh); ctx.lineTo(x+2, y-e.h-fh*0.8); ctx.lineTo(x+8, y-e.h); ctx.fill();
  ctx.shadowBlur=0;

  // Eyes — two white-hot points
  ctx.fillStyle='#ffee00'; ctx.shadowColor='#ffdd00'; ctx.shadowBlur=10;
  ctx.beginPath(); ctx.arc(x-5, y-e.h*0.72, 3.5, 0, Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(x+5, y-e.h*0.72, 3.5, 0, Math.PI*2); ctx.fill();
  ctx.shadowBlur=0;

  // Glowing footprints when moving
  if (e._footprintTimer > 0) {
    ctx.fillStyle=`rgba(255,80,0,${e._footprintTimer/20*0.4})`;
    ctx.beginPath(); ctx.ellipse(e._footX||x, y, 8, 4, 0, 0, Math.PI*2); ctx.fill();
  }

  if (overheating) {
    ctx.fillStyle='rgba(255,150,0,0.12)';
    ctx.beginPath(); ctx.ellipse(x, y-e.h*0.5, e.w*1.2, e.h*0.9, 0, 0, Math.PI*2); ctx.fill();
  }
}

// ── SKELETON — warlord undead with enchanted sword ────────────────────────────
function _drawSkeleton(e, t) {
  const x=e.x, y=e.y, f=e.facing;
  const spinning = e._spinAttack > 0;
  const chattering = Math.sin(t*8) > 0.7 && e.state==='patrol';

  ctx.save();
  if (spinning) { ctx.translate(x, y-e.h*0.5); ctx.rotate(t*8); ctx.translate(-x, -(y-e.h*0.5)); }

  // Leg bones
  ctx.fillStyle='#1e1e1e';
  ctx.fillRect(x-8, y-18, 5, 18); ctx.fillRect(x+3, y-18, 5, 18);
  // Knee joints
  ctx.fillStyle='#303030';
  ctx.beginPath(); ctx.arc(x-5, y-9, 4, 0, Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(x+6, y-9, 4, 0, Math.PI*2); ctx.fill();
  // Feet
  ctx.fillStyle='#282828';
  ctx.fillRect(x-11, y-3, 9, 5); ctx.fillRect(x+2, y-3, 9, 5);

  // Ribcage
  ctx.fillStyle='#1e1e1e';
  ctx.fillRect(x-7, y-e.h+10, 14, e.h-28);
  ctx.strokeStyle='#484840'; ctx.lineWidth=1.2;
  for (let i=0;i<5;i++) {
    const ry = y-e.h+14+i*7;
    ctx.beginPath(); ctx.moveTo(x-7, ry); ctx.quadraticCurveTo(x-13, ry+3, x-9, ry+6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x+7, ry); ctx.quadraticCurveTo(x+13, ry+3, x+9, ry+6); ctx.stroke();
  }
  // Spine
  ctx.strokeStyle='#383830'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(x, y-e.h+10); ctx.lineTo(x, y-18); ctx.stroke();

  // Skull
  ctx.fillStyle='#262620';
  ctx.beginPath(); ctx.ellipse(x, y-e.h+5, 9, 10, 0, 0, Math.PI*2); ctx.fill();
  // Jaw (chatters)
  ctx.fillStyle='#303028';
  ctx.fillRect(x-6, y-e.h+10+(chattering?2:0), 12, 5);
  ctx.strokeStyle='#484840'; ctx.lineWidth=0.8;
  for (let i=0;i<4;i++) ctx.beginPath(), ctx.moveTo(x-5+i*3, y-e.h+10+(chattering?2:0)), ctx.lineTo(x-5+i*3, y-e.h+14+(chattering?2:0)), ctx.stroke();
  // Brow ridge
  ctx.fillStyle='#1e1e18';
  ctx.fillRect(x-8, y-e.h, 16, 4);
  // Eye sockets — glowing
  ctx.fillStyle='#c0c8a0'; ctx.shadowColor='#d0e0b0'; ctx.shadowBlur=10;
  ctx.beginPath(); ctx.arc(x-3, y-e.h+4, 3.5, 0, Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(x+3, y-e.h+4, 3.5, 0, Math.PI*2); ctx.fill();
  ctx.shadowBlur=0;

  // Ornate shield
  if (e.blocks) {
    const bfx = f;
    ctx.fillStyle='#282820';
    ctx.beginPath();
    ctx.moveTo(x+bfx*10, y-e.h*0.8); ctx.lineTo(x+bfx*18, y-e.h*0.75); ctx.lineTo(x+bfx*20, y-e.h*0.45);
    ctx.lineTo(x+bfx*15, y-e.h*0.2); ctx.lineTo(x+bfx*10, y-e.h*0.25); ctx.fill();
    ctx.strokeStyle='#604060'; ctx.lineWidth=1;
    ctx.strokeRect(x+bfx*10, y-e.h*0.8, bfx*10, e.h*0.6);
    // Skull motif
    ctx.fillStyle='rgba(180,160,120,0.5)';
    ctx.beginPath(); ctx.arc(x+bfx*15, y-e.h*0.52, 3, 0, Math.PI*2); ctx.fill();
  }

  // Enchanted sword
  ctx.save(); ctx.translate(x-f*10, y-e.h+20); ctx.rotate(spinning ? 0 : f*0.2);
  ctx.fillStyle='#303028'; ctx.fillRect(0, -2, -f*14, 4); // pommel/grip
  ctx.strokeStyle='#c0c8a0'; ctx.shadowColor='#d0e0b0'; ctx.shadowBlur=6; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-f*28, 0); ctx.stroke(); // blade
  ctx.shadowBlur=0;
  ctx.fillStyle='#484848';
  ctx.fillRect(-f*4, -5, f*8, 10); // crossguard
  ctx.restore();

  ctx.restore();
}

// ── FRAGMENT — orbiting chaos shard ──────────────────────────────────────────
function _drawFragment(e, t) {
  const x=e.x, y=e.y;
  const spin = t*2.2;
  const bob = Math.sin(t*3)*4;
  ctx.save(); ctx.translate(x, y-e.h*0.5+bob);

  // Outer orbiting micro-shards
  ctx.fillStyle='rgba(170,68,255,0.4)';
  for (let i=0;i<3;i++) {
    const oa = spin*1.5 + (i/3)*Math.PI*2;
    const or = e.w*0.7;
    ctx.save(); ctx.translate(Math.cos(oa)*or, Math.sin(oa)*or*0.5); ctx.rotate(oa);
    ctx.beginPath(); ctx.moveTo(0,-4); ctx.lineTo(4,3); ctx.lineTo(-4,3); ctx.fill();
    ctx.restore();
  }

  // Main crystal spikes
  ctx.fillStyle='#aa44ff'; ctx.shadowColor='#aa44ff'; ctx.shadowBlur=14;
  for (let i=0;i<6;i++) {
    const a = spin + (i/6)*Math.PI*2;
    ctx.beginPath(); ctx.moveTo(0,0);
    ctx.lineTo(Math.cos(a)*e.w*0.7, Math.sin(a)*e.w*0.6);
    ctx.lineTo(Math.cos(a+0.4)*e.w*0.3, Math.sin(a+0.4)*e.w*0.3);
    ctx.fill();
  }
  ctx.shadowBlur=0;

  // Dark core
  ctx.fillStyle='#1c0030';
  ctx.beginPath(); ctx.arc(0, 0, e.w*0.3, 0, Math.PI*2); ctx.fill();

  // Inner light (pulsing color cycle)
  const hue = ((t*60)%360);
  ctx.fillStyle=`hsla(${hue},100%,75%,0.9)`; ctx.shadowColor=`hsla(${hue},100%,75%,1)`; ctx.shadowBlur=20;
  ctx.beginPath(); ctx.arc(0, 0, e.w*0.14, 0, Math.PI*2); ctx.fill();
  ctx.shadowBlur=0;

  ctx.restore();

  // Orbit indicator ring (subtle)
  if (e._orbitX !== undefined) {
    ctx.strokeStyle='rgba(170,68,255,0.08)'; ctx.lineWidth=1;
    const odx=e.x-e._orbitX, ody=e.y-e._orbitY;
    const or=Math.sqrt(odx*odx+ody*ody);
    ctx.beginPath(); ctx.arc(e._orbitX, e._orbitY, or, 0, Math.PI*2); ctx.stroke();
  }
}

// ── CORRUPTION — eldritch parasite with tendrils ─────────────────────────────
function _drawCorruption(e, t) {
  const x=e.x, y=e.y;
  const pulse = 0.8 + 0.2*Math.sin(t*4);
  const draining = e._drainPulse > 0;

  // Miasma aura
  ctx.fillStyle=`rgba(40,0,20,${0.15+pulse*0.07})`;
  ctx.beginPath(); ctx.ellipse(x, y-e.h*0.5, e.w*0.75*pulse, e.h*0.65, 0, 0, Math.PI*2); ctx.fill();

  // Tendril mass (body)
  ctx.fillStyle='#0e000a';
  ctx.beginPath(); ctx.ellipse(x, y-e.h*0.5, e.w*0.42*pulse, e.h*0.45, 0, 0, Math.PI*2); ctx.fill();

  // Writhing tendrils
  ctx.strokeStyle='#cc1133'; ctx.lineWidth=2.5; ctx.shadowColor='#ff2244'; ctx.shadowBlur=draining?14:6; ctx.lineCap='round';
  for (let i=0;i<6;i++) {
    const a = t*1.8+i*Math.PI/3;
    const r1 = e.w*0.35, r2 = e.w*0.62;
    const midA = a + Math.sin(t*2+i)*0.5;
    ctx.beginPath();
    ctx.moveTo(x+Math.cos(a)*r1*0.5, y-e.h*0.5+Math.sin(a)*e.h*0.3*0.5);
    ctx.quadraticCurveTo(x+Math.cos(midA)*r1, y-e.h*0.5+Math.sin(midA)*e.h*0.3, x+Math.cos(a)*r2, y-e.h*0.5+Math.sin(a)*e.h*0.45);
    ctx.stroke();
    // Tendril tip
    ctx.fillStyle=`rgba(255,30,60,0.6)`;
    ctx.beginPath(); ctx.arc(x+Math.cos(a)*r2, y-e.h*0.5+Math.sin(a)*e.h*0.45, 2.5, 0, Math.PI*2); ctx.fill();
  }
  ctx.shadowBlur=0;

  // Central eye
  ctx.fillStyle='#ff1133'; ctx.shadowColor='#ff2244'; ctx.shadowBlur=22*pulse;
  ctx.beginPath(); ctx.arc(x, y-e.h*0.56, 5.5*pulse, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle='#100005';
  ctx.beginPath(); ctx.arc(x, y-e.h*0.56, 2.5, 0, Math.PI*2); ctx.fill(); // pupil
  ctx.shadowBlur=0;

  // Drain ring when active
  if (draining) {
    ctx.strokeStyle=`rgba(255,0,60,${e._drainPulse/20*0.5})`; ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(x, y-e.h*0.5, e.w*0.7*(1+e._drainPulse/20), 0, Math.PI*2); ctx.stroke();
  }
}

// ── ZOMBIE — shambling corpse with grab attack ────────────────────────────────
function _drawZombie(e, t) {
  const x=e.x, y=e.y, f=e.facing;
  const lurch = (e.state==='chase'||e.state==='attack') ? Math.sin(t*1.8)*4 : 0;
  const grabbing = e._grabbing;

  ctx.save(); ctx.translate(lurch, 0);

  // Legs — uneven drag
  ctx.fillStyle='#0e0b04';
  ctx.fillRect(x-8, y-18, 6, 18);
  ctx.fillRect(x+2, y-18+Math.sin(t*1.5)*3, 6, 18-Math.sin(t*1.5)*3);

  // Torn pants
  ctx.fillStyle='#2a1e0c';
  ctx.fillRect(x-9, y-14, 4, 6); ctx.fillRect(x+5, y-16, 4, 6);

  // Body — slouched, exposed ribcage
  ctx.fillStyle='#0e0b04';
  ctx.fillRect(x-9, y-e.h+11, 18, e.h-29);
  // Visible ribs
  ctx.strokeStyle='#2a2010'; ctx.lineWidth=1;
  for (let i=0;i<3;i++) {
    const ry = y-e.h+16+i*7;
    ctx.beginPath(); ctx.moveTo(x-7, ry); ctx.quadraticCurveTo(x-12, ry+3, x-8, ry+6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x+7, ry); ctx.quadraticCurveTo(x+12, ry+3, x+8, ry+6); ctx.stroke();
  }
  // Torn shirt
  ctx.fillStyle='#1a1408';
  ctx.fillRect(x-9, y-e.h+11, 5, 14); ctx.fillRect(x+4, y-e.h+16, 5, 10);

  // Head — tilted, decaying
  ctx.fillStyle='#181408';
  ctx.beginPath(); ctx.ellipse(x+lurch*0.4, y-e.h+5, 8, 9, lurch*0.04, 0, Math.PI*2); ctx.fill();
  // Jawbone visible
  ctx.fillStyle='#222018';
  ctx.fillRect(x-5, y-e.h+10, 10, 4);
  // Empty eye socket
  ctx.fillStyle='#060402';
  ctx.beginPath(); ctx.arc(x-4, y-e.h+3, 3, 0, Math.PI*2); ctx.fill();
  // Dim glowing eye
  ctx.fillStyle='#6a5220'; ctx.shadowColor='#8a7030'; ctx.shadowBlur=4;
  ctx.beginPath(); ctx.arc(x+3, y-e.h+3, 2, 0, Math.PI*2); ctx.fill();
  ctx.shadowBlur=0;
  // Open moaning mouth
  ctx.fillStyle='#0a0806';
  ctx.beginPath(); ctx.ellipse(x, y-e.h+9, 4, 2.5, 0, 0, Math.PI*2); ctx.fill();

  // Dragging arm — normal or grabbing
  ctx.fillStyle='#0e0b04';
  if (grabbing) {
    // Both arms out grabbing
    ctx.fillRect(x-e.w*0.5, y-e.h*0.6, e.w, 4);
    ctx.fillStyle='#1a1408';
    ctx.fillRect(x-e.w*0.5-4, y-e.h*0.6-3, 8, 10); ctx.fillRect(x+e.w*0.5-4, y-e.h*0.6-3, 8, 10);
  } else {
    // One arm dragging down, other reaching forward
    ctx.fillRect(x-f*6, y-e.h*0.58, f*14, 4); // reaching arm
    ctx.fillRect(x+f*2, y-e.h*0.35, -f*6, 18); // dragging arm
  }

  ctx.restore();

  // Grabbed overlay — haze around player when grabbed
  if (grabbing) {
    ctx.fillStyle='rgba(30,20,0,0.12)';
    ctx.beginPath(); ctx.ellipse(x, y-e.h*0.5, e.w*1.5, e.h*1.2, 0, 0, Math.PI*2); ctx.fill();
  }
}

function _drawGeneric(e, t) {
  ctx.fillStyle = e.color;
  ctx.fillRect(e.x-e.w/2, e.y-e.h, e.w, e.h);
  ctx.fillStyle = e.accent;
  ctx.fillRect(e.x-e.w/2+2, e.y-e.h, e.w-4, e.h*0.35);
}

// ── Hazard drawings ───────────────────────────────────────────────────────────
function _drawLavaPool(pool, t) {
  if (pool.life <= 0) return;
  const alpha = Math.min(1, pool.life/30) * (0.6+0.3*Math.sin(t*4));
  ctx.fillStyle=`rgba(255,80,0,${alpha*0.4})`;
  ctx.beginPath(); ctx.ellipse(pool.x, pool.y, pool.r, pool.r*0.35, 0, 0, Math.PI*2); ctx.fill();
  ctx.strokeStyle=`rgba(255,160,0,${alpha*0.7})`; ctx.lineWidth=2; ctx.shadowColor='#ff6600'; ctx.shadowBlur=8;
  ctx.beginPath(); ctx.ellipse(pool.x, pool.y, pool.r, pool.r*0.35, 0, 0, Math.PI*2); ctx.stroke();
  ctx.shadowBlur=0;
}

function _drawArrowTrap(trap, t) {
  if (trap.triggered) return;
  const pulse = 0.5+0.5*Math.sin(t*3);
  ctx.fillStyle=`rgba(200,160,32,${0.5+pulse*0.3})`;
  ctx.beginPath(); ctx.moveTo(trap.x, trap.y-8); ctx.lineTo(trap.x-4, trap.y); ctx.lineTo(trap.x+4, trap.y); ctx.fill();
  ctx.strokeStyle=`rgba(200,160,32,${pulse*0.5})`; ctx.lineWidth=1;
  ctx.beginPath(); ctx.arc(trap.x, trap.y, 14, 0, Math.PI*2); ctx.stroke();
}

function _drawRootTrap(trap, t) {
  if (trap.triggered) return;
  const pulse = 0.4+0.4*Math.sin(t*2);
  ctx.fillStyle=`rgba(40,160,30,${pulse*0.6})`;
  ctx.beginPath(); ctx.ellipse(trap.x, trap.y, 16, 8, 0, 0, Math.PI*2); ctx.fill();
  ctx.strokeStyle=`rgba(60,200,40,${pulse*0.5})`; ctx.lineWidth=1.5;
  for (let i=0;i<4;i++) {
    const ra = (i/4)*Math.PI*2 + t;
    ctx.beginPath(); ctx.moveTo(trap.x, trap.y); ctx.lineTo(trap.x+Math.cos(ra)*18, trap.y+Math.sin(ra)*9); ctx.stroke();
  }
}

function _drawWraithDecoy(decoy, t) {
  const alpha = Math.min(1, decoy.life/20) * 0.35;
  ctx.globalAlpha = alpha;
  ctx.fillStyle='#1144aa';
  ctx.beginPath(); ctx.ellipse(decoy.x, decoy.y-20, 8, 22, 0, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle='#88ccff';
  ctx.fillRect(decoy.x-5, decoy.y-40, 4, 2); ctx.fillRect(decoy.x+1, decoy.y-40, 4, 2);
  ctx.globalAlpha=1;
  decoy.life--;
}

// ── Overlays ──────────────────────────────────────────────────────────────────
function _drawNeutralAura(e, t) {
  if (!e.isNeutral || e.state==='neutral_hostile' || e.state==='neutral_done') return;
  ctx.globalAlpha = 1;
  const glow = 0.25+0.15*Math.abs(Math.sin(t*2));
  ctx.strokeStyle=`rgba(64,255,128,${glow})`; ctx.lineWidth=2;
  ctx.strokeRect(e.x-e.w/2-4, e.y-e.h-4, e.w+8, e.h+8);
}

function _drawNeutralTargetMark(e, t) {
  if (!e.isNeutralTarget || e.state==='dead') return;
  ctx.globalAlpha = 1;
  const pulse = 0.6 + 0.4*Math.abs(Math.sin(t*3));
  ctx.strokeStyle=`rgba(255,50,50,${pulse})`; ctx.lineWidth=2;
  ctx.shadowColor='#ff0000'; ctx.shadowBlur=8*pulse;
  ctx.strokeRect(e.x-e.w/2-3, e.y-e.h-3, e.w+6, e.h+6);
  ctx.shadowBlur=0;
  const bob = Math.sin(t*2.5+e.x*0.01)*3;
  ctx.font='15px serif'; ctx.textAlign='center';
  ctx.fillStyle=`rgba(255,80,80,${pulse})`;
  ctx.shadowColor='#ff0000'; ctx.shadowBlur=6;
  ctx.fillText('☠', e.x, e.y-e.h-8+bob);
  ctx.shadowBlur=0;
}

function _drawHPBar(e) {
  if (e.hp >= e.maxHp) return;
  ctx.globalAlpha = 1;
  const bw=e.w+10, bx=e.x-bw/2, by=e.y-e.h-12;
  ctx.fillStyle='#222'; ctx.fillRect(bx, by, bw, 4);
  ctx.fillStyle=e.accent; ctx.fillRect(bx, by, bw*(e.hp/e.maxHp), 4);
}

function _drawDeathFade(e, t) {
  if (!e._deathT) e._deathT = t;
  const age = t - e._deathT;
  if (age > 1.5) return;
  ctx.save();
  ctx.globalAlpha = Math.max(0, 1-age*0.7);
  ctx.fillStyle = e.accent;
  ctx.beginPath(); ctx.ellipse(e.x, e.y-e.h*(0.5*(1-age)), e.w*0.5*(1+age*0.5), e.h*(0.5-age*0.3), 0, 0, Math.PI*2); ctx.fill();
  if (e.deathMsg) {
    ctx.font='13px Cinzel,Georgia,serif'; ctx.textAlign='center';
    ctx.fillStyle=`rgba(255,255,255,${Math.max(0,1-age)})`;
    ctx.fillText(e.deathMsg, e.x, e.y-e.h-10);
  }
  ctx.restore(); ctx.globalAlpha=1;
}
