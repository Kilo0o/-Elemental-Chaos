// render/deathscreen.js - death screen (single respawn option) + ending screens

import { ctx, CW, CH, DPR } from '../canvas.js';
import { P, State, CAM } from '../state.js';
import { FLAGS } from '../gameflags.js';
import { isInteract, Prev } from '../input.js';
import { respawnZoneEnemies } from '../enemies.js';
import { ZONES } from '../zones/zones.js';
import { VW, VH } from '../canvas.js';
import { resetBossForRespawn } from '../bosses.js';

const DEATH_LINES = [
  "The Accord was broken in a single night. It is being repaired slowly, by someone who keeps getting up.",
  "The void is patient. So is the world. One of them is on your side.",
  "Les Briseurs were brilliant and completely wrong. You do not have to be either one.",
  "The water spirit pressed outward for twelve years without progress. It did not stop pressing.",
  "The roots grow after grief. Not instead of it. After.",
  "The wind still tries. That is the wind's nature.",
  "The fire never went out. It was just pointed wrong.",
  "Twelve years. Four spirits. One door. You are still here.",
  "The God of Chaos found it interesting that anything tries at all.",
];

let choiceTimer = 0;

export function updateDeathScreen(dt) {
  if (!State.showDeathScreen) return;
  choiceTimer = Math.max(0, choiceTimer - dt);
  if (choiceTimer > 0) return;

  if (isInteract() && !Prev.interact) _chooseA();
}

function _chooseA() {
  FLAGS.deathCount++;
  const z = ZONES[State.currentZoneId];
  const wasFightingBoss = !!(State.boss && !State.boss.dead);

  if (wasFightingBoss) {
    // Died to boss - respawn before the anteroom gate, boss fully resets (no dialogue on re-entry)
    const bossSpawn = z.bossRoomSpawn || z.spawn;
    P.x = bossSpawn.x; P.y = bossSpawn.y;
    P.hp = Math.ceil(P.maxHp * 0.65);
    P.mana = Math.ceil(P.maxMana * 0.65);
    P.stamina = P.maxStamina;
    P.vx = 0; P.vy = 0; P.dead = false;
    State.showDeathScreen = false;
    // Reset boss: null it out, re-arms trigger without dialogue
    State.boss = resetBossForRespawn(State.boss);
  } else {
    // Died to regular enemies - respawn at zone start, respawn enemies, apply ×2 penalty (never stacks)
    FLAGS.deathPenaltyActive = true;
    respawnZoneEnemies(State.currentZoneId);
    P.x = z.spawn.x; P.y = z.spawn.y;
    P.hp = Math.ceil(P.maxHp * 0.65);
    P.mana = Math.ceil(P.maxMana * 0.65);
    P.stamina = P.maxStamina;
    P.vx = 0; P.vy = 0; P.dead = false;
    State.showDeathScreen = false;
    State.boss = null;
  }

  choiceTimer = 60;
  CAM.x = Math.max(0, Math.min(z.w - VW, P.x - VW/2));
  CAM.y = Math.max(0, Math.min(z.h - VH, (P.y - 22) - VH/2));
}

export function drawDeathScreen() {
  if (!State.showDeathScreen) return;
  const t = Date.now() / 1000;
  ctx.save(); ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

  ctx.fillStyle = `rgba(0,0,0,${Math.min(0.92, 0.4+0.52*Math.sin(t*0.5))})`;
  ctx.fillRect(0, 0, CW, CH);

  ctx.textAlign = 'center';

  // Main title
  ctx.font = 'bold 34px Cinzel,Georgia,serif';
  ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.lineWidth = 4; ctx.lineJoin = 'round';
  ctx.strokeText('THE ACCORD HOLDS', CW/2, CH/2 - 80);
  ctx.fillStyle = '#cc2233'; ctx.shadowColor = '#cc2233'; ctx.shadowBlur = 28;
  ctx.fillText('THE ACCORD HOLDS', CW/2, CH/2 - 80); ctx.shadowBlur = 0;

  // Rotating death quote - changes each time based on death count
  const quoteIdx = (FLAGS.deathCount || 0) % DEATH_LINES.length;
  const quote = DEATH_LINES[quoteIdx];
  ctx.font = 'italic 14px Cinzel,Georgia,serif';
  ctx.fillStyle = 'rgba(200,169,110,0.65)';
  // Word-wrap the quote
  const words = quote.split(' ');
  let row = ''; const maxW = CW * 0.55; let qy = CH/2 - 38;
  for (const w of words) {
    const test = row ? row + ' ' + w : w;
    if (ctx.measureText(test).width > maxW) {
      ctx.fillText(row, CW/2, qy); row = w; qy += 20;
    } else row = test;
  }
  ctx.fillText(row, CW/2, qy);

  // Divider
  ctx.strokeStyle = 'rgba(200,169,110,0.18)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(CW/2 - 160, CH/2); ctx.lineTo(CW/2 + 160, CH/2); ctx.stroke();

  // Return prompt
  const pulse = 0.7 + 0.3 * Math.abs(Math.sin(t * 2.5));
  ctx.font = 'bold 17px Cinzel,Georgia,serif';
  ctx.fillStyle = `rgba(200,169,110,${pulse})`;
  ctx.shadowColor = '#c8a96e'; ctx.shadowBlur = 12 * pulse;
  ctx.fillText('[ E ] - Return', CW/2, CH/2 + 28);
  ctx.shadowBlur = 0;

  ctx.font = '12px Cinzel,Georgia,serif';
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  const wasBoss = !!(State.boss && State.boss.dead === false);
  ctx.fillText(
    wasBoss ? 'Respawn before the arena  ·  Boss resets' : 'Respawn at zone entrance  ·  Enemies restored',
    CW/2, CH/2 + 52
  );

  ctx.restore();
}

export function drawEndingScreen() {
  if (!State.showEnding) return;
  const t = Date.now() / 1000;
  ctx.save(); ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = 'rgba(0,0,0,0.96)'; ctx.fillRect(0, 0, CW, CH);
  ctx.textAlign = 'center';

  if (State.endingType === 'bad') {
    const ac = '#cc2233';
    ctx.font = 'bold 28px Cinzel,Georgia,serif';
    ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.lineWidth = 4; ctx.lineJoin = 'round';
    ctx.strokeText('ENDING - THE DOOR IS SEALED', CW/2, CH * 0.22);
    ctx.fillStyle = ac; ctx.shadowColor = ac; ctx.shadowBlur = 22;
    ctx.fillText('ENDING - THE DOOR IS SEALED', CW/2, CH * 0.22); ctx.shadowBlur = 0;
    ctx.font = '15px Cinzel,Georgia,serif'; ctx.fillStyle = 'rgba(255,255,255,0.72)';
    const badLines = [
      'The Chosen of Chaos falls. Deep below, something shifts - but does not break.',
      'The God of Chaos is still there. Quieted. Sealed.',
      'Not gone.',
      '',
      'The four elemental spirits are free. The world breathes again, unevenly.',
      'The door to the catacombs holds for now.',
      '',
      'Someone will have to close it properly. From the inside.',
      'The four divine artifacts are still out there.',
      'The Echoes are still waiting.',
    ];
    let ly = CH * 0.32;
    for (const line of badLines) {
      if (line === '') { ly += 10; continue; }
      ctx.fillText(line, CW/2, ly); ly += 22;
    }
    ctx.font = '13px Cinzel,Georgia,serif'; ctx.fillStyle = 'rgba(200,169,110,0.45)';
    ctx.fillText(`${FLAGS.deathCount} deaths  ·  ${FLAGS.divineCount}/4 divine artifacts collected`, CW/2, CH * 0.86);

  } else {
    const c = '#c8a96e';
    const glow = ctx.createRadialGradient(CW/2, CH * 0.35, 0, CW/2, CH * 0.35, 180);
    const ga = 0.06 + 0.03 * Math.abs(Math.sin(t * 0.7));
    glow.addColorStop(0, `rgba(200,169,110,${ga * 3})`);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, CW, CH);
    ctx.font = 'bold 26px Cinzel,Georgia,serif';
    ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.lineWidth = 4; ctx.lineJoin = 'round';
    ctx.strokeText('THE ACCORD IS RESTORED', CW/2, CH * 0.18);
    ctx.fillStyle = c; ctx.shadowColor = c; ctx.shadowBlur = 22;
    ctx.fillText('THE ACCORD IS RESTORED', CW/2, CH * 0.18); ctx.shadowBlur = 0;
    ctx.font = '15px Cinzel,Georgia,serif'; ctx.fillStyle = 'rgba(255,255,255,0.78)';
    const trueLines = [
      'The God of Chaos returns to the void.',
      'Not defeated. Returned. There is a difference.',
      '',
      'The door the heretics opened closes from the inside. Properly this time,.',
      'The five elemental spirits are free. The Accord holds again.',
      '',
      'Lunaire stands at the top of the Cathedral steps at dawn.',
      'She does not say anything for a long time.',
      '',
    ];
    let ly2 = CH * 0.27;
    for (const line of trueLines) {
      if (line === '') { ly2 += 10; continue; }
      ctx.fillText(line, CW/2, ly2); ly2 += 22;
    }
    ctx.font = `italic 15px Cinzel,Georgia,serif`;
    ctx.fillStyle = `rgba(200,169,110,${0.7 + 0.2 * Math.abs(Math.sin(t * 1.2))})`;
    ctx.fillText('"The world has time now. So do I."', CW/2, ly2);
    ctx.font = '13px Cinzel,Georgia,serif'; ctx.fillStyle = 'rgba(200,169,110,0.45)';
    ctx.fillText(`${FLAGS.deathCount} deaths  ·  all five artifacts  ·  the conversation finished`, CW/2, CH * 0.88);
  }
  ctx.restore();
}
