// render/titlescreen.js — Gothic title screen

import { ctx, CW, CH } from '../canvas.js';
import { State } from '../state.js';
import { isAnyKey } from '../input.js';

let _stars = null;
let _particles = [];
let _started = false;

function _initStars() {
  _stars = Array.from({length: 120}, () => ({
    x: Math.random() * CW,
    y: Math.random() * CH * 0.75,
    r: Math.random() * 1.6 + 0.3,
    blink: Math.random() * Math.PI * 2,
    speed: 0.015 + Math.random() * 0.03,
  }));
}

function _spawnParticle() {
  _particles.push({
    x: Math.random() * CW,
    y: CH + 10,
    vx: (Math.random() - 0.5) * 0.6,
    vy: -(0.3 + Math.random() * 0.8),
    life: 1, maxLife: 1,
    r: Math.random() * 3 + 1,
    color: Math.random() < 0.5 ? '#c8a96e' : '#ddeeff',
  });
}

export function updateTitleScreen(dt) {
  if (!State.titleScreen) return;
  if (!_stars) _initStars();

  State.titleTimer += dt;

  // Phase: intro → ready after 1.5s
  if (State.titlePhase === 'intro' && State.titleTimer > 90) {
    State.titlePhase = 'ready';
  }

  // Particles
  if (Math.random() < 0.06 * dt) _spawnParticle();
  _particles = _particles.filter(p => {
    p.x += p.vx * dt; p.y += p.vy * dt; p.life -= 0.008 * dt;
    return p.life > 0 && p.y > -20;
  });

  // Press any key to advance: ready → controls → fade
  if (State.titlePhase === 'ready' && isAnyKey() && !_started) {
    _started = true;
    State.titlePhase = 'controls';
    State.titleTimer = 0;
    setTimeout(() => { _started = false; }, 300); // brief debounce
  }

  if (State.titlePhase === 'controls' && isAnyKey() && !_started) {
    _started = true;
    State.titlePhase = 'fade';
    State.titleTimer = 0;
  }

  // Fade to game
  if (State.titlePhase === 'fade') {
    State.titleFade += 0.025 * dt;
    if (State.titleFade >= 1) {
      State.titleScreen = false;
      State.titleFade = 0;
      State.titlePhase = 'intro';
      _started = false;
      State.titleTimer = 0;
    }
  }
}

function _drawControls(t) {
  // Background
  const sky = ctx.createLinearGradient(0, 0, 0, CH);
  sky.addColorStop(0, '#000008'); sky.addColorStop(1, '#0a0518');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, CW, CH);

  // Stars (reuse)
  if (_stars) {
    for (const s of _stars) {
      const a = 0.25 + 0.25 * Math.abs(Math.sin(s.blink + t * s.speed));
      ctx.fillStyle = `rgba(220,220,255,${a})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI*2); ctx.fill();
    }
  }

  const fadeIn = Math.min(1, State.titleTimer / 18);
  ctx.globalAlpha = fadeIn;

  // Panel
  const pw = 820, ph = 480, px = (CW - pw) / 2, py = (CH - ph) / 2 - 10;
  ctx.fillStyle = 'rgba(4,2,16,0.88)';
  ctx.fillRect(px, py, pw, ph);
  ctx.strokeStyle = 'rgba(200,169,110,0.45)'; ctx.lineWidth = 1.5;
  ctx.strokeRect(px, py, pw, ph);
  ctx.strokeStyle = 'rgba(200,169,110,0.15)'; ctx.lineWidth = 1;
  ctx.strokeRect(px+6, py+6, pw-12, ph-12);

  // Title
  ctx.textAlign = 'center';
  ctx.font = 'bold 28px Cinzel, Georgia, serif';
  ctx.fillStyle = '#c8a96e';
  ctx.shadowColor = '#c8a96e'; ctx.shadowBlur = 16;
  ctx.fillText('CONTROLS', CW/2, py + 44);
  ctx.shadowBlur = 0;

  // Divider
  ctx.strokeStyle = 'rgba(200,169,110,0.35)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(px+40, py+56); ctx.lineTo(px+pw-40, py+56); ctx.stroke();

  // Controls data: [key label, action, category]
  const COLS = [
    {
      title: 'MOVEMENT',
      color: '#88bbff',
      entries: [
        ['← → / A D',   'Move'],
        ['↑ / W / Z',   'Jump  (double jump)'],
        ['Shift',        'Dash'],
        ['↓ / S',        'Drop through platform'],
      ]
    },
    {
      title: 'COMBAT',
      color: '#ff8866',
      entries: [
        ['Space / J',   'Attack'],
        ['K',           'Parry  (reflects projectiles)'],
        ['R',           'Heal HP  (costs mana)'],
        ['T',           'Restore Mana  (costs HP)'],
      ]
    },
    {
      title: 'INTERACTION',
      color: '#88ffaa',
      entries: [
        ['E / F',        'Interact / Advance dialogue'],
        ['Tab / I',      'Open Inventory'],
        ['↑ ↓ ← →',     'Navigate inventory'],
        ['Enter / E',    'Use / Equip item'],
      ]
    },
    {
      title: 'TIPS',
      color: '#ffdd88',
      entries: [
        ['Moonfire',     'Heals you  (enemies stay dead)'],
        ['Parry timing', 'Stuns enemies, reflects boss shots'],
        ['Kill counter', 'Boss door shows enemies left'],
        ['Dungeon keys', 'Spare the Neutral Spirit to get key'],
      ]
    },
  ];

  const colW = (pw - 80) / 2;
  const rowH = 76;

  for (let c = 0; c < COLS.length; c++) {
    const col = COLS[c];
    const cx = px + 40 + (c % 2) * (colW + 20);
    const cy = py + 75 + Math.floor(c / 2) * (rowH * 2 + 28);

    // Section header
    ctx.textAlign = 'left';
    ctx.font = 'bold 14px Cinzel, Georgia, serif';
    ctx.fillStyle = col.color;
    ctx.shadowColor = col.color; ctx.shadowBlur = 8;
    ctx.fillText(col.title, cx, cy);
    ctx.shadowBlur = 0;

    // Underline
    ctx.strokeStyle = col.color + '55'; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(cx, cy+4); ctx.lineTo(cx + colW - 20, cy+4); ctx.stroke();

    // Entries
    for (let e = 0; e < col.entries.length; e++) {
      const [key, action] = col.entries[e];
      const ey = cy + 20 + e * 18;

      // Key pill
      ctx.fillStyle = 'rgba(200,169,110,0.13)';
      const kw = 110;
      ctx.fillRect(cx, ey - 11, kw, 14);
      ctx.strokeStyle = 'rgba(200,169,110,0.3)'; ctx.lineWidth = 0.8;
      ctx.strokeRect(cx, ey - 11, kw, 14);

      ctx.font = 'bold 13px Cinzel, Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#e8d090';
      ctx.fillText(key, cx + kw/2, ey);

      // Action
      ctx.textAlign = 'left';
      ctx.font = '13px Cinzel, Georgia, serif';
      ctx.fillStyle = 'rgba(200,200,220,0.75)';
      ctx.fillText(action, cx + kw + 8, ey);
    }
  }

  // Bottom prompt
  const pp = 0.5 + 0.5 * Math.abs(Math.sin(t * 2.2));
  ctx.globalAlpha = fadeIn * pp;
  ctx.font = '14px Cinzel, Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#c8a96e';
  ctx.fillText('— PRESS ANY KEY TO START —', CW/2, py + ph + 28);
  ctx.globalAlpha = 1;
}

export function drawTitleScreen() {
  if (!State.titleScreen) return;
  if (!_stars) return;

  const t = Date.now() / 1000;

  // ── Sky gradient ────────────────────────────────────────────────────────────
  const sky = ctx.createLinearGradient(0, 0, 0, CH);
  sky.addColorStop(0,   '#000008');
  sky.addColorStop(0.5, '#04020e');
  sky.addColorStop(1,   '#0a0518');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CW, CH);

  // ── Stars ───────────────────────────────────────────────────────────────────
  for (const s of _stars) {
    const a = 0.4 + 0.6 * Math.abs(Math.sin(s.blink + t * s.speed));
    ctx.fillStyle = `rgba(220,220,255,${a})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // ── Moon ────────────────────────────────────────────────────────────────────
  const moonX = CW * 0.78, moonY = CH * 0.2;
  const moonR = 58;
  // Outer glow
  const moonGrad = ctx.createRadialGradient(moonX, moonY, moonR*0.3, moonX, moonY, moonR*1.8);
  moonGrad.addColorStop(0,   'rgba(180,200,255,0.22)');
  moonGrad.addColorStop(0.5, 'rgba(120,150,220,0.08)');
  moonGrad.addColorStop(1,   'rgba(0,0,0,0)');
  ctx.fillStyle = moonGrad;
  ctx.beginPath(); ctx.arc(moonX, moonY, moonR*1.8, 0, Math.PI*2); ctx.fill();
  // Moon body
  ctx.fillStyle = '#c8d8f0';
  ctx.shadowColor = '#aabbee'; ctx.shadowBlur = 30;
  ctx.beginPath(); ctx.arc(moonX, moonY, moonR, 0, Math.PI*2); ctx.fill();
  ctx.shadowBlur = 0;
  // Crescent shadow
  ctx.fillStyle = '#020210';
  ctx.beginPath(); ctx.arc(moonX - moonR*0.28, moonY, moonR*0.88, 0, Math.PI*2); ctx.fill();

  // ── Cathedral silhouette ────────────────────────────────────────────────────
  const groundY = CH * 0.72;
  ctx.fillStyle = '#02020a';

  // Central tower
  ctx.fillRect(CW/2 - 60, groundY - 340, 120, 340);
  // Pointed arch top
  ctx.beginPath();
  ctx.moveTo(CW/2 - 60, groundY - 340);
  ctx.lineTo(CW/2, groundY - 420);
  ctx.lineTo(CW/2 + 60, groundY - 340);
  ctx.fill();
  // Side towers
  for (const sx of [CW/2 - 180, CW/2 + 140]) {
    ctx.fillRect(sx, groundY - 240, 40, 240);
    ctx.beginPath();
    ctx.moveTo(sx, groundY - 240);
    ctx.lineTo(sx + 20, groundY - 290);
    ctx.lineTo(sx + 40, groundY - 240);
    ctx.fill();
  }
  // Nave body
  ctx.fillRect(CW/2 - 260, groundY - 180, 520, 180);
  // Windows (glowing)
  const winGold = 'rgba(200,169,110,0.18)';
  ctx.fillStyle = winGold;
  for (let wx of [-100, -40, 20, 80]) {
    ctx.fillRect(CW/2 + wx, groundY - 160, 20, 60);
    ctx.beginPath();
    ctx.arc(CW/2 + wx + 10, groundY - 160, 10, Math.PI, 0);
    ctx.fill();
  }
  // Rose window glow
  const roseX = CW/2, roseY = groundY - 260;
  ctx.fillStyle = `rgba(200,169,110,${0.1 + 0.08*Math.sin(t*0.8)})`;
  ctx.beginPath(); ctx.arc(roseX, roseY, 28, 0, Math.PI*2); ctx.fill();

  // ── Foreground ground ───────────────────────────────────────────────────────
  ctx.fillStyle = '#010108';
  ctx.fillRect(0, groundY, CW, CH - groundY);

  // Fog layer
  const fog = ctx.createLinearGradient(0, groundY - 60, 0, groundY + 40);
  fog.addColorStop(0, 'rgba(10,5,30,0)');
  fog.addColorStop(1, 'rgba(10,5,30,0.7)');
  ctx.fillStyle = fog;
  ctx.fillRect(0, groundY - 60, CW, 100);

  // ── Lunaire silhouette (right side, near moon) ──────────────────────────────
  const lx = CW * 0.72, ly = groundY - 2;
  ctx.fillStyle = '#01010a';
  // Body
  ctx.fillRect(lx - 8, ly - 80, 18, 80);
  // Cloak
  ctx.beginPath();
  ctx.moveTo(lx - 18, ly); ctx.lineTo(lx - 8, ly - 60);
  ctx.lineTo(lx + 10, ly - 60); ctx.lineTo(lx + 18, ly);
  ctx.fill();
  // Hood/head
  ctx.beginPath(); ctx.arc(lx + 1, ly - 84, 12, 0, Math.PI*2); ctx.fill();
  // Glowing eyes
  const eyeA = 0.6 + 0.4 * Math.abs(Math.sin(t * 1.5));
  ctx.fillStyle = `rgba(200,220,255,${eyeA})`;
  ctx.shadowColor = '#ddeeff'; ctx.shadowBlur = 8;
  ctx.fillRect(lx - 3, ly - 88, 3, 2);
  ctx.fillRect(lx + 2, ly - 88, 3, 2);
  ctx.shadowBlur = 0;

  // ── Ascending particles ─────────────────────────────────────────────────────
  for (const p of _particles) {
    ctx.globalAlpha = p.life * 0.7;
    ctx.fillStyle = p.color;
    ctx.shadowColor = p.color; ctx.shadowBlur = 6;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI*2); ctx.fill();
    ctx.shadowBlur = 0;
  }
  ctx.globalAlpha = 1;

  // ── Fade-in veil (intro) ────────────────────────────────────────────────────
  const introAge = Math.min(1, State.titleTimer / 80);
  if (introAge < 1) {
    ctx.fillStyle = `rgba(0,0,0,${1 - introAge})`;
    ctx.fillRect(0, 0, CW, CH);
  }

  // ── Title text ──────────────────────────────────────────────────────────────
  const textAlpha = Math.min(1, Math.max(0, (State.titleTimer - 60) / 40));
  if (textAlpha > 0) {
    ctx.globalAlpha = textAlpha;

    // Decorative line
    ctx.strokeStyle = 'rgba(200,169,110,0.4)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(CW/2 - 320, CH*0.36); ctx.lineTo(CW/2 + 320, CH*0.36); ctx.stroke();

    // Subtitle above
    ctx.font = '16px Cinzel, Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(150,160,200,0.8)';
    ctx.fillText('A GOTHIC SOULS-LIKE METROIDVANIA', CW/2, CH*0.36 - 14);

    // Main title
    ctx.font = 'bold 72px Cinzel, Georgia, serif';
    ctx.fillStyle = '#c8a96e';
    ctx.shadowColor = '#c8a96e';
    ctx.shadowBlur = 40 + 10 * Math.abs(Math.sin(t * 0.8));
    ctx.fillText('ELEMENTAL CHAOS', CW/2, CH*0.36 + 68);
    ctx.shadowBlur = 0;

    // Decorative line
    ctx.strokeStyle = 'rgba(200,169,110,0.4)';
    ctx.beginPath(); ctx.moveTo(CW/2 - 320, CH*0.36 + 82); ctx.lineTo(CW/2 + 320, CH*0.36 + 82); ctx.stroke();

    // Tagline
    ctx.font = 'italic 18px Cinzel, Georgia, serif';
    ctx.fillStyle = 'rgba(200,210,240,0.7)';
    ctx.fillText('"The gods have fallen. The world remembers."', CW/2, CH*0.36 + 108);

    // Lore blurb
    ctx.font = '13px Cinzel, Georgia, serif';
    ctx.fillStyle = 'rgba(140,150,180,0.55)';
    ctx.fillText('Four elemental realms. Ancient divine weapons. One sealed door.', CW/2, CH*0.36 + 128);

    ctx.globalAlpha = 1;
  }

  // ── Controls screen ─────────────────────────────────────────────────────────
  if (State.titlePhase === 'controls') {
    _drawControls(t);
    // Fade-out overlay
    if (State.titlePhase === 'fade') {
      ctx.fillStyle = `rgba(0,0,0,${State.titleFade})`;
      ctx.fillRect(0, 0, CW, CH);
    }
    return;
  }
  if (State.titlePhase === 'ready') {
    const pp = 0.5 + 0.5 * Math.abs(Math.sin(t * 2.2));
    ctx.globalAlpha = pp;
    ctx.font = '15px Cinzel, Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#c8a96e';
    ctx.fillText('— PRESS ANY KEY TO BEGIN —', CW/2, CH * 0.88);
    ctx.globalAlpha = 1;
  }

  // ── Fade-out overlay ────────────────────────────────────────────────────────
  if (State.titlePhase === 'fade') {
    ctx.fillStyle = `rgba(0,0,0,${State.titleFade})`;
    ctx.fillRect(0, 0, CW, CH);
  }
}
