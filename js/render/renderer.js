// render/index.js — full render pipeline

import { ctx, CW, CH, ZOOM, VW, VH, DPR } from '../canvas.js';
import { CAM, State }                 from '../state.js';
import { P }                          from '../state.js';

import { drawBackground }              from './background.js';
import { drawParallax }                from './parallax.js';
import { drawPlatforms }               from './platforms.js';
import { drawPortals }                 from './portals.js';
import { drawBigDoor }                 from './door.js';
import { drawNPCs }                    from './draw_npcs.js';
import { drawEnemies }                 from './draw_enemies.js';
import { drawPlayer }                  from './player.js';
import { drawCombatFX }                from './combat_fx.js';
import { drawBoss, drawBossHUD }       from './boss.js';
import { drawHUD }                     from './hud.js';
import { drawFade }                    from './fade.js';
import { drawDialogue }                from './dialogue.js';
import { drawDeathScreen, drawEndingScreen } from './deathscreen.js';
import { drawTitleScreen }             from './titlescreen.js';
import { drawPuzzles, drawBossGate, drawAnteroomGate } from './draw_puzzles.js';
import { drawInventory }               from './inventory.js';
import { drawMoonfires }               from './moonfire.js';
import { drawCutscene }                from '../cutscenes.js';

// Draw boss head drop item on the ground
function drawHeadDrop() {
  const zoneId = State.currentZoneId;
  const drop = State.headDrops[zoneId];
  if (!drop || drop.collected) return;

  const t = Date.now() / 1000;
  const bob = Math.sin(t * 2) * 4;
  const glow = 0.5 + 0.5 * Math.abs(Math.sin(t * 1.5));

  // Glow halo
  ctx.save();
  ctx.shadowColor = '#cc7722';
  ctx.shadowBlur = 16 * glow;
  ctx.font = '34px serif';
  ctx.textAlign = 'center';
  ctx.fillText('💀', drop.x, drop.y - 20 + bob);
  ctx.shadowBlur = 0;
  ctx.restore();

  // [E] prompt if player is close
  const dx = Math.abs(P.x - drop.x);
  const dy = Math.abs(P.y - drop.y);
  if (dx < 80 && dy < 100) {
    ctx.font = 'bold 14px Cinzel,Georgia,serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = `rgba(255,220,100,${0.7 + 0.3 * Math.abs(Math.sin(t * 4))})`;
    ctx.fillText('[E] Take head', drop.x, drop.y - 52 + bob);
  }
}

export function drawFrame(enemies, npcs) {
  // Reset transform and apply DPR scaling — this is the fix for blurry text on HiDPI screens
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.clearRect(0, 0, CW, CH);

  // Title screen takes over the whole canvas
  if (State.titleScreen) {
    drawTitleScreen();
    return;
  }

  // World space
  ctx.save();
  ctx.scale(ZOOM, ZOOM);
  ctx.translate(-CAM.x, -CAM.y);

  drawBackground();
  drawParallax();
  drawPlatforms();
  drawPortals();
  drawBigDoor();
  drawNPCs(npcs);
  drawMoonfires();
  drawEnemies(enemies);
  drawBoss(State.boss);
  drawHeadDrop();
  drawPlayer();
  drawCombatFX();
  drawPuzzles();
  drawAnteroomGate();
  drawBossGate();

  ctx.restore();

  // Screen-space overlays
  drawFade();
  drawHUD();
  drawBossHUD(State.boss);
  if (!State.cutscene) drawDialogue();
  drawDeathScreen();
  drawEndingScreen();
  drawInventory();
  drawCutscene(); // always on top (except title)
}
