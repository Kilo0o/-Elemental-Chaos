// render/hud.js — HUD: HP/Mana/Stamina bars, minimap, inventory

import { ctx, CW, CH, DPR } from '../canvas.js';
import { P, State }    from '../state.js';
import { ZONES, ZONE_COLORS } from '../zones/zones.js';
import { DSH_CD }      from '../physics.js';
import { FLAGS }       from '../gameflags.js';
import { ITEMS }       from '../items.js';

const GY_VAL=700, UGY_VAL=980, GH_VAL=50;
const CELL_W=34, CELL_H=20, CELL_GAP=3;
const BAR_X=18, BAR_W=150, BAR_H=10, BAR_RADIUS=3;

function roundRect(x,y,w,h,r) {
  r = Math.min(r, w/2, h/2);
  ctx.beginPath();
  ctx.moveTo(x+r,y); ctx.lineTo(x+w-r,y); ctx.quadraticCurveTo(x+w,y,x+w,y+r);
  ctx.lineTo(x+w,y+h-r); ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  ctx.lineTo(x+r,y+h); ctx.quadraticCurveTo(x,y+h,x,y+h-r);
  ctx.lineTo(x,y+r); ctx.quadraticCurveTo(x,y,x+r,y);
  ctx.closePath();
}

function drawBar(x,y,cur,max,fill,flash,flashTimer,label) {
  const t = Date.now()/1000, pct = Math.max(0, Math.min(1, cur/max));
  ctx.fillStyle = 'rgba(0,0,0,0.65)'; roundRect(x,y,BAR_W,BAR_H,BAR_RADIUS); ctx.fill();
  if (pct > 0) {
    ctx.fillStyle = flashTimer > 0 ? flash : fill;
    ctx.globalAlpha = 0.85 + 0.15*Math.abs(Math.sin(t*3));
    roundRect(x,y,BAR_W*pct,BAR_H,BAR_RADIUS); ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.fillRect(x+BAR_RADIUS,y+2,(BAR_W*pct)-BAR_RADIUS*2,3);
  }
  ctx.strokeStyle = fill + '55'; ctx.lineWidth = 1; roundRect(x,y,BAR_W,BAR_H,BAR_RADIUS); ctx.stroke();
  ctx.font = '15px Cinzel,Georgia,serif'; ctx.textAlign = 'left';
  ctx.fillStyle = fill + 'bb'; ctx.fillText(label, x, y-2);
  ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.fillText(`${Math.ceil(cur)}/${max}`, x+BAR_W, y-2);
}

export function drawHUD() {
  const z = ZONES[State.currentZoneId];
  const acc = z.acc, t = Date.now()/1000;
  ctx.save(); ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

  // Zone banner
  ctx.textAlign = 'center'; ctx.font = 'bold 18px Cinzel,Georgia,serif';
  ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
  const bannerText = z.icon + ' ' + z.name.toUpperCase() + ' ' + z.icon;
  ctx.strokeText(bannerText, CW/2, 28);
  ctx.fillStyle = acc;
  ctx.fillText(bannerText, CW/2, 28);
  ctx.font = '13px Cinzel,Georgia,serif'; ctx.fillStyle = acc + '99';
  ctx.fillText(z.lore, CW/2, 46);

  // Minimap
  const zones = Object.values(ZONES);
  const maxCol = Math.max(...zones.map(zz => zz.mapPos.col));
  const maxRow = Math.max(...zones.map(zz => zz.mapPos.row));
  const gridW = (maxCol+1)*(CELL_W+CELL_GAP) - CELL_GAP;
  const gridH = (maxRow+1)*(CELL_H+CELL_GAP) - CELL_GAP;
  const startX = CW - 12 - gridW, startY = 12;
  ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(startX-5, startY-5, gridW+10, gridH+10);
  for (const zz of zones) {
    if (zz.hideOnMinimap) continue; 
    const {col, row} = zz.mapPos;
    const cx = startX + col*(CELL_W+CELL_GAP), cy = startY + row*(CELL_H+CELL_GAP);
    const col2 = ZONE_COLORS[zz.id], isCur = zz.id === State.currentZoneId;
    ctx.fillStyle = col2 + (isCur ? '55' : '25'); ctx.fillRect(cx, cy, CELL_W, CELL_H);
    ctx.strokeStyle = col2 + (isCur ? 'dd' : '44'); ctx.lineWidth = isCur ? 1.5 : 0.8;
    ctx.strokeRect(cx+0.5, cy+0.5, CELL_W-1, CELL_H-1);
    ctx.font = '15px Cinzel,Georgia,serif'; ctx.textAlign = 'center';
    ctx.fillStyle = col2 + (isCur ? 'ff' : '88');
    ctx.fillText(zz.icon, cx+CELL_W/2, cy+CELL_H/2+3);
    if (FLAGS.bossKilled[zz.id]) { ctx.fillStyle = '#ffffff88'; ctx.fillText('✓', cx+CELL_W-6, cy+8); }
  }
  const pcx = startX + z.mapPos.col*(CELL_W+CELL_GAP) + (P.x/z.w)*CELL_W;
  const pcy = startY + z.mapPos.row*(CELL_H+CELL_GAP) + CELL_H/2;
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(pcx, pcy, 2.5, 0, Math.PI*2); ctx.fill();

  // Bars
  const BY_HP = CH - 110;
  drawBar(BAR_X, BY_HP,    P.hp,      P.maxHp,      '#cc2233','#ff6677', P.hpFlash,   'HP');
  drawBar(BAR_X, BY_HP+18, P.mana,    P.maxMana,    '#1155dd','#4499ff', P.manaFlash, 'MANA');
  const staColor = P.stamina < 20 ? '#cc4400' : '#aa8800';
  drawBar(BAR_X, BY_HP+36, P.stamina, P.maxStamina, staColor, '#ffcc00', 0,           'STA');

  // Regen hints
  if (P.mana > 0 && P.hp < P.maxHp) {
    const pp = 0.4 + 0.35*Math.abs(Math.sin(t*2.8));
    ctx.font = '15px Cinzel,Georgia,serif'; ctx.textAlign = 'left';
    ctx.fillStyle = `rgba(204,34,51,${pp})`;
    ctx.fillText('[R] Soigner', BAR_X+BAR_W+8, BY_HP+BAR_H-1);
  }
  if (P.hp > 3 && P.mana < P.maxMana) {
    const pp = 0.4 + 0.35*Math.abs(Math.sin(t*2.8));
    ctx.font = '15px Cinzel,Georgia,serif'; ctx.textAlign = 'left';
    ctx.fillStyle = `rgba(17,85,221,${pp})`;
    ctx.fillText('[T] Mana', BAR_X+BAR_W+8, BY_HP+18+BAR_H-1);
  }

  // Dash cooldown
  if (P.dashCooldown > 0) {
    ctx.font = '13px Cinzel,Georgia,serif'; ctx.textAlign = 'left';
    ctx.fillStyle = acc + '88'; ctx.fillText('DASH', BAR_X, CH-36);
    ctx.fillStyle = '#ffffff12'; ctx.fillRect(BAR_X, CH-30, 70, 4);
    ctx.fillStyle = acc + 'bb'; ctx.fillRect(BAR_X, CH-30, 70*(1-P.dashCooldown/DSH_CD), 4);
  }

  // Underground depth
  if (P.y > GY_VAL + GH_VAL + 20) {
    const depth = Math.round(((P.y - (GY_VAL+GH_VAL)) / (UGY_VAL - (GY_VAL+GH_VAL))) * 100);
    ctx.font = '13px Cinzel,Georgia,serif'; ctx.textAlign = 'left';
    ctx.fillStyle = acc + '60'; ctx.fillText(`▼ UNDERGROUND ${depth}%`, BAR_X, CH-52);
  }

  // Divine weapons indicator
  const dc = FLAGS.divineCount;
  if (dc > 0) {
    ctx.font = '16px Cinzel,Georgia,serif'; ctx.textAlign = 'left';
    ctx.fillStyle = '#c8a96e88';
    const icons = ['🔱','🛡️','⚜️','🌙'].slice(0, dc).join(' ');
    ctx.fillText(icons, BAR_X, CH-68);
  }

  // Dungeon keys indicator
  const KEY_ICONS = { fire:'🔥', water:'🌊', air:'🌬', plants:'🌿' };
  const KEY_COLORS = { fire:'#ff6600', water:'#1166ee', air:'#44aadd', plants:'#33cc55' };
  const keyArr = ['fire','water','air','plants'].filter(k => FLAGS.dungeonKeys.has(k));
  if (keyArr.length > 0) {
    ctx.font = '15px Cinzel,Georgia,serif'; ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillText('Cles:', BAR_X, CH-82);
    keyArr.forEach((k, i) => {
      ctx.fillStyle = KEY_COLORS[k] + 'cc';
      ctx.fillText(KEY_ICONS[k], BAR_X + 28 + i*16, CH-82);
    });
  }

  // Pillar hits counter
  if (State.currentZoneId==='cathedral' && FLAGS.pillarHits>0 && !FLAGS.pillarRewardGiven) {
    ctx.font = '16px Cinzel,Georgia,serif'; ctx.textAlign = 'center';
    ctx.fillStyle = '#c8a96e66';
    ctx.fillText(`Pilier: ${FLAGS.pillarHits}/15`, CW/2, CH-26);
  }

  // [Tab/I] inventory hint
  if (FLAGS.inventory.length > 0) {
    ctx.font = '15px Cinzel,Georgia,serif'; ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(200,169,110,0.45)';
    ctx.fillText('[Tab] Inventaire', CW-12, CH-10);
  }

  // Weapon equipped
  const weaponPriority = ['lunar_artifact','lance_divine','shield_divine','armor_divine','pillar_sword'];
  const equipped = FLAGS.inventory.find(i => weaponPriority.includes(i));
  if (equipped && ITEMS[equipped]) {
    ctx.font = '13px Cinzel,Georgia,serif'; ctx.textAlign = 'right';
    ctx.fillStyle = acc + 'aa';
    ctx.fillText(ITEMS[equipped].icon + ' ' + ITEMS[equipped].name, CW-12, CH-26);
  }

  // Controls hint
  ctx.font = '15px Cinzel,Georgia,serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff18';
  ctx.fillText('←→ Bouger · ↑/W Saut · Shift Dash · E Interagir · Space Attaque · K Parade · R HP · T Mana', CW/2, CH-10);

  // Parry flash
  if (P.parrying) {
    ctx.font = 'bold 15px Cinzel,Georgia,serif'; ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(0,0,0,0.8)'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
    ctx.strokeText('⚡ PARADE', CW/2, CH-170);
    ctx.fillStyle = 'rgba(255,220,80,0.95)';
    ctx.fillText('⚡ PARADE', CW/2, CH-170);
  }

  ctx.restore();
}
