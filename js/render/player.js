// render/player.js — detailed player: animated cloak, legs, weapon glow, combo indicator

import { ctx }     from '../canvas.js';
import { P, State } from '../state.js';
import { ZONES }   from '../zones/zones.js';
import { FLAGS }   from '../gameflags.js';
import { getComboStep, getComboTimer } from '../combat.js';
import { getEquipped } from '../items.js';

const COMBO_COLORS = ['#e0e8ff', '#ffcc44', '#ff6622'];

export function drawPlayer() {
  const z  = ZONES[State.currentZoneId];
  const ac = z.acc;
  const t  = Date.now() / 1000;

  ctx.save();
  ctx.translate(P.x, P.y);

  // Post-hit blink
  if (P.postHitInvince > 0 && Math.floor(t * 14) % 2 === 0) { ctx.restore(); return; }

  // ── Dash afterimages ─────────────────────────────────────────────────────
  if (P.dashing) {
    for (let i = 1; i <= 6; i++) {
      const a = Math.round(Math.max(0, 90 - i * 15)).toString(16).padStart(2, '0');
      ctx.fillStyle = ac + a;
      const ox = P.facing > 0 ? -i * 10 : i * 10;
      ctx.beginPath();
      ctx.moveTo(ox - P.w/2 + 2, -P.h);
      ctx.lineTo(ox + P.w/2 - 2, -P.h);
      ctx.lineTo(ox + P.w/2 + 6, 0);
      ctx.lineTo(ox - P.w/2 - 6, 0);
      ctx.closePath();
      ctx.fill();
    }
  }

  // ── Double-jump sparkle ring ─────────────────────────────────────────────
  if (!P.onGround && P.vy < 0 && P.jumps === 2) {
    for (let i = 0; i < 6; i++) {
      const ang = i * Math.PI * 2/6 + t * 6;
      const rx = Math.cos(ang) * 14;
      const ry = Math.sin(ang) * 6;
      ctx.fillStyle = ac + '88';
      ctx.beginPath(); ctx.arc(rx, -P.h*0.5 + ry, 2, 0, Math.PI*2); ctx.fill();
    }
  }

  // ── Parry gold shield flash ──────────────────────────────────────────────
  if (P.parrying) {
    const pa = P.parryTimer / 20;
    ctx.fillStyle = `rgba(255,210,60,${pa * 0.22})`;
    ctx.beginPath(); ctx.ellipse(0, -P.h*0.5, P.w + 14, P.h*0.6, 0, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = `rgba(255,210,60,${pa * 0.6})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, -P.h*0.5, P.w + 14, P.h*0.6, 0, 0, Math.PI*2); ctx.stroke();
  }

  // Flip for facing direction
  ctx.scale(P.facing, 1);

  // ── Ground shadow ────────────────────────────────────────────────────────
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath(); ctx.ellipse(0, 2, P.w * 0.5, 4, 0, 0, Math.PI*2); ctx.fill();

  // ── Animated legs ────────────────────────────────────────────────────────
  const moving = Math.abs(P.vx) > 0.8 && P.onGround;
  const airborne = !P.onGround;
  const legSwing = moving ? Math.sin(t * 12) * 8 : 0;
  const legLen = 10;

  // Left leg
  const ll = airborne ? (P.vy < 0 ? 6 : -4) : legSwing;
  ctx.fillStyle = '#0c0c14';
  ctx.beginPath();
  ctx.moveTo(-5, 0); ctx.lineTo(-5 + ll * 0.4, -legLen);
  ctx.lineTo(-2 + ll * 0.4, -legLen); ctx.lineTo(-2, 0);
  ctx.fill();
  // Right leg
  const rl = airborne ? (P.vy < 0 ? -6 : 4) : -legSwing;
  ctx.beginPath();
  ctx.moveTo(2, 0); ctx.lineTo(2 + rl * 0.4, -legLen);
  ctx.lineTo(5 + rl * 0.4, -legLen); ctx.lineTo(5, 0);
  ctx.fill();

  // ── Cloak — wider, flowing hem ───────────────────────────────────────────
  const cloakSway = moving ? Math.sin(t * 10) * 3 : Math.sin(t * 1.6) * 1.5;
  const hasArmor  = FLAGS.inventory.includes('armor_divine');

  ctx.fillStyle = hasArmor ? '#0a0a1a' : '#07070e';
  ctx.beginPath();
  ctx.moveTo(-P.w/2 - 7 + cloakSway, 0);
  ctx.lineTo(-P.w/2 - 2, -P.h * 0.42);
  ctx.lineTo( P.w/2 + 2,  -P.h * 0.42);
  ctx.lineTo( P.w/2 + 7 - cloakSway, 0);
  ctx.quadraticCurveTo(P.w/2 + 2, -4, 0, -2);
  ctx.quadraticCurveTo(-P.w/2 - 2, -4, -P.w/2 - 7 + cloakSway, 0);
  ctx.fill();

  // Cloak inner fold — depth
  ctx.fillStyle = '#04040a';
  ctx.beginPath();
  ctx.moveTo(-4 + cloakSway*0.3, 0);
  ctx.lineTo(-3, -P.h * 0.38);
  ctx.lineTo( 3,  -P.h * 0.38);
  ctx.lineTo( 4 - cloakSway*0.3, 0);
  ctx.fill();

  // Divine armor glow rim
  if (hasArmor) {
    ctx.strokeStyle = ac + '55'; ctx.lineWidth = 1.5;
    ctx.strokeRect(-P.w/2 - 2, -P.h, P.w + 4, P.h * 0.54);
  }

  // ── Body ─────────────────────────────────────────────────────────────────
  ctx.fillStyle = hasArmor ? '#141420' : '#111116';
  ctx.fillRect(-P.w/2, -P.h, P.w, P.h * 0.55);

  // Chest detail — thin accent stripe
  ctx.fillStyle = ac + '33';
  ctx.fillRect(-P.w/2 + 4, -P.h + 8, P.w - 8, 3);

  // ── Hood ─────────────────────────────────────────────────────────────────
  // Hood body
  ctx.fillStyle = '#0c0c14';
  ctx.fillRect(-P.w/2 + 2, -P.h - 2, P.w - 4, 14);
  // Hood peak
  ctx.beginPath();
  ctx.moveTo(-P.w/2 + 3, -P.h - 2);
  ctx.lineTo(3, -P.h - 18);
  ctx.lineTo(P.w/2 - 3, -P.h - 2);
  ctx.fill();
  // Hood shadow underside
  ctx.fillStyle = '#040408';
  ctx.fillRect(-P.w/2 + 4, -P.h + 2, P.w - 8, 6);

  // ── Glowing eye ──────────────────────────────────────────────────────────
  const eyeGlow = 0.7 + 0.3 * Math.abs(Math.sin(t * 2.5));
  ctx.fillStyle = ac; ctx.shadowColor = ac; ctx.shadowBlur = 10 * eyeGlow;
  ctx.fillRect(2, -P.h + 5, 8, 3);
  ctx.shadowBlur = 0;

  // ── Weapon (animates during attack — the sprite itself swings) ───────────
  _drawWeapon(ac, t);

  // ── Combo indicator dots ──────────────────────────────────────────────────
  const cs = getComboStep();
  const ct = getComboTimer();
  if (ct > 0 || P.attacking) {
    for (let i = 0; i < 3; i++) {
      const filled = i < cs;
      ctx.beginPath();
      ctx.arc((i - 1) * 9, -P.h - 22, 3.5, 0, Math.PI * 2);
      if (filled) {
        ctx.fillStyle = COMBO_COLORS[i];
        ctx.shadowColor = COMBO_COLORS[i]; ctx.shadowBlur = 8;
        ctx.fill(); ctx.shadowBlur = 0;
      } else {
        ctx.strokeStyle = '#ffffff33'; ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
  }

  ctx.restore();
}

// ── Weapon shapes ─────────────────────────────────────────────────────────────
// Coordinate system here: ctx already has ctx.scale(P.facing,1) applied.
// So +X always points "forward" (in facing direction), -Y is up.
// Pivot: (px, py) = (P.w/2+1, -P.h*0.78) = roughly (12, -37) from player base.
// Blade drawn along +X from origin, length ~54 (sword) or ~92 (lance).
//
// angle 0 = forward, -PI/2 = up, +PI/2 = down, ±PI = backward
// Rest pose: -PI*0.5 (blade points straight up)
//
// Attack arcs:
//   side:  windup -PI*(1.05+step*0.04) → follow-through +PI*(0.18+step*0.05)
//          (blade pulled behind head, sweeps overhead forward in a big arc)
//   up:    windup +PI*0.30 → peak -PI*0.85
//          (blade drops forward-down, sweeps powerfully upward past vertical)
//   down:  windup -PI*0.62 → chop +PI*0.52
//          (blade raised up-behind head, chops straight down)
function _drawWeapon(ac, t) {
  const equipped = getEquipped();

  // ── Lunar orb — not a swinging weapon, draw statically ──────────────────
  if (equipped === 'lunar_artifact') {
    const wx = P.w / 2 + 4, wy = -P.h * 0.90;
    const orbit = t * 1.4;
    ctx.fillStyle = '#c8d8ff'; ctx.shadowColor = '#ddeeff'; ctx.shadowBlur = 16;
    ctx.beginPath(); ctx.arc(wx + 8, wy, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#08081e';
    ctx.beginPath(); ctx.arc(wx + 12, wy - 2, 7, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ddeeff'; ctx.shadowColor = '#ddeeff'; ctx.shadowBlur = 8;
    ctx.beginPath(); ctx.arc(wx + 8 + Math.cos(orbit) * 14, wy + Math.sin(orbit) * 6, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    return;
  }

  // ── Shield — held upright on the forearm ────────────────────────────────
  if (equipped === 'shield_divine') {
    const wx = P.w / 2 + 3, wy = -P.h * 0.78;
    ctx.fillStyle = '#1144aa'; ctx.shadowColor = '#3366ff'; ctx.shadowBlur = 8;
    // Shield face — tall and narrow, arm slightly raised
    ctx.beginPath();
    ctx.moveTo(wx,      wy);
    ctx.lineTo(wx + 11, wy + 6);
    ctx.lineTo(wx + 11, wy + 38);
    ctx.lineTo(wx,      wy + 44);
    ctx.lineTo(wx - 1,  wy + 22);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#88aaff'; ctx.lineWidth = 1.5;
    ctx.stroke();
    // Boss emblem line
    ctx.strokeStyle = '#3366ff88'; ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(wx + 5, wy + 12); ctx.lineTo(wx + 5, wy + 32);
    ctx.stroke();
    ctx.shadowBlur = 0;
    return;
  }

  // ── Lance — completely separate thrust path (no rotation swing) ─────────
  if (equipped === 'lance_divine') {
    _drawLanceThrust(ac, t);
    return;
  }

  // ── Pivot: hand / upper arm position ────────────────────────────────────
  const px = P.w / 2 + 1;
  const py = -P.h * 0.78;

  // ── Compute swing angle ──────────────────────────────────────────────────
  // angle 0 = horizontal forward, -PI/2 = points up, +PI/2 = points down, ±PI = points back
  // Rest: blade points straight up
  let angle      = -Math.PI * 0.5;
  let comboColor = null;

  if (P.attacking) {
    const step = getComboStep() === 0 ? 2 : getComboStep() - 1;
    const dur  = step === 2 ? 14 : 10;
    const prog = Math.min(1, 1 - P.attackTimer / dur);
    const ep   = _ease(prog);
    comboColor = COMBO_COLORS[Math.min(step, 2)];

    if (P.attackDir === 'up') {
      // Drop blade forward-down, then sweep powerfully upward past vertical (uppercut arc)
      angle = _lerp(Math.PI * 0.30, -Math.PI * 0.85, ep);
    } else if (P.attackDir === 'down') {
      // Raise blade up-behind head, then chop straight down
      angle = _lerp(-Math.PI * 0.62, Math.PI * 0.52, ep);
    } else {
      // Overhead arc slash — blade pulled back past vertical, sweeps forward in a big arc
      const windStart = -Math.PI * (1.05 + step * 0.04);
      const windEnd   =  Math.PI * (0.18 + step * 0.05);
      angle = _lerp(windStart, windEnd, ep);
    }
  }

  // ── Draw weapon sprite, pivoted and rotated ──────────────────────────────
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(angle);

  if (equipped === 'pillar_sword') {
    _drawPillarSword(ac, comboColor);
  } else {
    // sword_base, armor_divine (passive), or anything unrecognised → base sword
    _drawFallenSword(ac, comboColor);
  }

  ctx.restore();
}

function _lerp(a, b, t) { return a + (b - a) * t; }
function _ease(t) { return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t; }

// All weapon shapes: grip at (0,0), blade extends along +X, guard perpendicular on Y
function _drawFallenSword(ac, comboColor) {
  const len = 54;
  // Grip stub (behind pivot)
  ctx.fillStyle = '#8a7040';
  ctx.fillRect(-8, -1.5, 8, 3);
  // Cross-guard
  ctx.fillStyle = '#c8a970';
  ctx.fillRect(-1, -5, 3, 10);
  // Blade
  ctx.fillStyle = comboColor || '#b8c4d0';
  if (comboColor) { ctx.shadowColor = comboColor; ctx.shadowBlur = 7; }
  ctx.beginPath();
  ctx.moveTo(0,  2.5);
  ctx.lineTo(len * 0.85,  1.2);
  ctx.lineTo(len, 0);
  ctx.lineTo(len * 0.85, -1.2);
  ctx.lineTo(0, -2.5);
  ctx.closePath();
  ctx.fill();
  // Fuller groove
  ctx.fillStyle = '#728090'; ctx.shadowBlur = 0;
  ctx.fillRect(2, -0.6, len * 0.75, 1.2);
}

function _drawPillarSword(ac, comboColor) {
  const len = 54;
  ctx.fillStyle = '#8a7040';
  ctx.fillRect(-8, -1.5, 8, 3);
  ctx.fillStyle = '#c8a970';
  ctx.fillRect(-1, -5, 3, 10);
  // Steel base
  ctx.fillStyle = '#728090';
  ctx.beginPath();
  ctx.moveTo(0,  2.5); ctx.lineTo(len * 0.85,  1.2);
  ctx.lineTo(len, 0);  ctx.lineTo(len * 0.85, -1.2);
  ctx.lineTo(0, -2.5); ctx.closePath(); ctx.fill();
  // Glowing accent overlay
  const col = comboColor || ac;
  ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 9;
  ctx.beginPath();
  ctx.moveTo(0, 1.2); ctx.lineTo(len * 0.85, 0.5);
  ctx.lineTo(len, 0); ctx.lineTo(len * 0.85, -0.5);
  ctx.lineTo(0, -1.2); ctx.closePath(); ctx.fill();
  ctx.shadowBlur = 0;
}

// ── Lance thrust — translation-only animation (no rotation swing) ─────────
// Grip anchored at player's side; the whole lance slides forward/back on its axis.
// Direction tilt is a fixed angle per attackDir, never swings through an arc.
function _drawLanceThrust(ac, t) {
  const px = P.w / 2 + 2;
  const py = -P.h * 0.72;

  const idleBob    = Math.sin(t * 1.8) * 1.5;
  let lanceAngle   = 0;         // 0 = horizontal forward (rest)
  let thrustOffset = 0;
  let comboColor   = null;
  let inExtend     = false;     // true during the outbound phase (for afterimage)

  if (P.attacking) {
    const step = getComboStep() === 0 ? 2 : getComboStep() - 1;
    const dur  = step === 2 ? 14 : 10;
    const prog = Math.min(1, 1 - P.attackTimer / dur);
    comboColor = COMBO_COLORS[Math.min(step, 2)];

    // Angle snaps to direction — no swing arc, just aim and stab
    if      (P.attackDir === 'up')   lanceAngle = -Math.PI * 0.34; // ~61° upward
    else if (P.attackDir === 'down') lanceAngle =  Math.PI * 0.24; // ~43° downward
    // side: stays 0 (perfectly horizontal)

    const maxThrust = 22 + step * 10; // 22 / 32 / 42 px

    if (step === 2) {
      // Big lunge: coil → explode → hold → retract
      if (prog < 0.18)       thrustOffset = _lerp(0,          -9,          prog / 0.18);
      else if (prog < 0.48)  thrustOffset = _lerp(-9,          maxThrust, (prog - 0.18) / 0.30);
      else if (prog < 0.68)  thrustOffset = maxThrust;                      // hold
      else                   thrustOffset = _lerp(maxThrust,   0,          (prog - 0.68) / 0.32);
      inExtend = prog >= 0.18 && prog < 0.48;
    } else {
      // Quick jab: short coil → snap out → retract
      if (prog < 0.14)       thrustOffset = _lerp(0,          -5,          prog / 0.14);
      else if (prog < 0.46)  thrustOffset = _lerp(-5,          maxThrust, (prog - 0.14) / 0.32);
      else                   thrustOffset = _lerp(maxThrust,   0,          (prog - 0.46) / 0.54);
      inExtend = prog >= 0.14 && prog < 0.46;
    }
  }

  ctx.save();
  ctx.translate(px, py + (P.attacking ? 0 : idleBob));
  ctx.rotate(lanceAngle);

  // ── Speed-line afterimage on tip during extend phase ──────────────────────
  if (inExtend && thrustOffset > 2) {
    for (let i = 1; i <= 3; i++) {
      ctx.save();
      ctx.translate(thrustOffset - i * 10, 0);
      ctx.globalAlpha = 0.22 - i * 0.06;
      _drawLanceShape(ac, t, comboColor);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  ctx.translate(thrustOffset, 0);
  _drawLanceShape(ac, t, comboColor);

  ctx.restore();
}

function _drawLanceShape(ac, t, comboColor) {
  const len = 92;
  // Long shaft (grip behind pivot → tip forward)
  ctx.fillStyle = '#b8900a';
  ctx.fillRect(-14, -1.8, len * 0.76 + 14, 3.6);
  // Cross-guard at grip
  ctx.fillStyle = '#e8c030'; ctx.shadowColor = '#ffd700'; ctx.shadowBlur = 5;
  ctx.fillRect(-2, -8, 4, 16);
  ctx.shadowBlur = 0;
  // Spearhead
  const col = comboColor || '#ffe060';
  ctx.fillStyle = col; ctx.shadowColor = '#ffd700'; ctx.shadowBlur = comboColor ? 16 : 10;
  ctx.beginPath();
  ctx.moveTo(len * 0.62,  0);
  ctx.lineTo(len * 0.76, -8);
  ctx.lineTo(len,          0);
  ctx.lineTo(len * 0.76,  8);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
}

function _drawShieldAndSword(ac, comboColor) {
  // Shield on off-arm (perpendicular to blade, so on Y axis)
  ctx.fillStyle = '#1144aa'; ctx.shadowColor = '#3366ff'; ctx.shadowBlur = 6;
  ctx.fillRect(-6, -20, 12, 40);
  ctx.strokeStyle = '#88aaff'; ctx.lineWidth = 1.5;
  ctx.strokeRect(-6, -20, 12, 40);
  ctx.shadowBlur = 0;
  _drawFallenSword(ac, comboColor);
}
