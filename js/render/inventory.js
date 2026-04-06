// render/inventory.js — Full-screen Gothic inventory panel
// Layout: left column = item grid, right pane = item details + equip/use

import { ctx, CW, CH } from '../canvas.js';
import { State }        from '../state.js';
import { FLAGS }        from '../gameflags.js';
import { ITEMS, getEquipped, equipItem, useItem } from '../items.js';
import {
  isInvUp, isInvDown, isInvLeft, isInvRight,
  isInvConfirm, isInvClose, isInventory, Prev,
} from '../input.js';

const COLS      = 4;
const CELL      = 72;     // cell size px
const GRID_X    = 60;
const GRID_Y    = 120;
const DETAIL_X  = GRID_X + COLS * CELL + 40;
const DETAIL_W  = CW - DETAIL_X - 40;

// Items the player should never see as equippable (quest items)
const QUEST_ITEMS = new Set(['book']);

// ── Update (called from main loop when inventoryOpen) ─────────────────────
export function updateInventory() {
  const inv = FLAGS.inventory;
  if (!inv.length) return;

  const len = inv.length;
  let sel  = State.inventorySelected;

  // Navigation
  if (isInvDown()  && !Prev.invDown)  sel = (sel + COLS) < len ? sel + COLS : sel;
  if (isInvUp()    && !Prev.invUp)    sel = (sel - COLS) >= 0  ? sel - COLS : sel;
  if (isInvRight() && !Prev.invRight) sel = Math.min(sel + 1, len - 1);
  if (isInvLeft()  && !Prev.invLeft)  sel = Math.max(sel - 1, 0);

  State.inventorySelected = Math.min(sel, len - 1);

  // Confirm — equip or use
  if (isInvConfirm() && !Prev.invConfirm) {
    const itemId = inv[State.inventorySelected];
    if (itemId && !QUEST_ITEMS.has(itemId)) {
      const def = ITEMS[itemId];
      if (def) {
        if (def.damage !== undefined) {
          equipItem(itemId);
        } else if (def.consumable) {
          useItem(itemId);
        }
      }
    }
  }

  // Close
  if (isInvClose() && !Prev.invClose) {
    State.inventoryOpen = false;
  }

  // Update Prev flags
  Prev.invUp      = isInvUp();
  Prev.invDown    = isInvDown();
  Prev.invLeft    = isInvLeft();
  Prev.invRight   = isInvRight();
  Prev.invConfirm = isInvConfirm();
  Prev.invClose   = isInvClose();
}

// ── Draw ──────────────────────────────────────────────────────────────────
export function drawInventory() {
  if (!State.inventoryOpen) return;

  const inv = FLAGS.inventory;
  const t   = Date.now() / 1000;

  // ── Overlay backdrop ──────────────────────────────────────────────────
  ctx.fillStyle = 'rgba(4,2,12,0.92)';
  ctx.fillRect(0, 0, CW, CH);

  // ── Outer border ─────────────────────────────────────────────────────
  ctx.strokeStyle = '#c8a96e';
  ctx.lineWidth   = 2;
  ctx.strokeRect(30, 30, CW - 60, CH - 60);
  ctx.strokeStyle = '#c8a96e44';
  ctx.lineWidth   = 1;
  ctx.strokeRect(34, 34, CW - 68, CH - 68);

  // ── Title ─────────────────────────────────────────────────────────────
  ctx.font      = 'bold 22px Cinzel,Georgia,serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#c8a96e';
  ctx.fillText('INVENTORY', GRID_X, 80);

  ctx.font      = '13px Cinzel,Georgia,serif';
  ctx.fillStyle = '#888';
  ctx.fillText('[Tab / I] Close  |  [↑↓←→] Navigate  |  [E / Enter] Equip', GRID_X, 98);

  // ── Equipped indicator ────────────────────────────────────────────────
  const eqId = getEquipped();
  if (eqId && ITEMS[eqId]) {
    ctx.font      = '13px Cinzel,Georgia,serif';
    ctx.fillStyle = '#44ff88';
    ctx.textAlign = 'right';
    ctx.fillText(`Equipped: ${ITEMS[eqId].icon} ${ITEMS[eqId].name}`, CW - 44, 80);
    ctx.textAlign = 'left';
  }

  // ── Divider ───────────────────────────────────────────────────────────
  ctx.strokeStyle = '#c8a96e44';
  ctx.lineWidth   = 1;
  ctx.beginPath();
  ctx.moveTo(GRID_X, 106); ctx.lineTo(CW - 44, 106);
  ctx.stroke();

  // ── Item Grid ─────────────────────────────────────────────────────────
  if (inv.length === 0) {
    ctx.font      = '16px Cinzel,Georgia,serif';
    ctx.fillStyle = '#555';
    ctx.fillText("No items found.", GRID_X, GRID_Y + 40);
  }

  inv.forEach((id, i) => {
    const def  = ITEMS[id];
    if (!def) return;
    const col  = i % COLS;
    const row  = Math.floor(i / COLS);
    const cx   = GRID_X + col * CELL;
    const cy   = GRID_Y + row * CELL;
    const sel  = i === State.inventorySelected;
    const isEq = id === eqId;

    // Cell background
    if (sel) {
      const pulse = 0.5 + 0.5 * Math.abs(Math.sin(t * 3));
      ctx.fillStyle = `rgba(200,169,110,${0.18 + 0.1 * pulse})`;
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.04)';
    }
    ctx.fillRect(cx + 2, cy + 2, CELL - 4, CELL - 4);

    // Border
    ctx.strokeStyle = sel ? '#c8a96e' : (isEq ? '#44ff88' : '#333');
    ctx.lineWidth   = sel ? 2 : 1;
    ctx.strokeRect(cx + 2, cy + 2, CELL - 4, CELL - 4);

    // Equipped glow
    if (isEq) {
      ctx.shadowColor = '#44ff88';
      ctx.shadowBlur  = 8;
    }

    // Icon
    ctx.font      = '32px serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.fillText(def.icon, cx + CELL / 2, cy + CELL / 2 + 10);

    ctx.shadowBlur = 0;

    // Equipped badge
    if (isEq) {
      ctx.font      = '15px Cinzel,Georgia,serif';
      ctx.fillStyle = '#44ff88';
      ctx.fillText('Equipped', cx + CELL / 2, cy + CELL - 6);
    }

    // Short name below icon
    ctx.font      = '15px Cinzel,Georgia,serif';
    ctx.fillStyle = sel ? '#c8a96e' : '#aaa';
    // Truncate long names
    const shortName = def.name.length > 12 ? def.name.slice(0, 11) + '…' : def.name;
    ctx.fillText(shortName, cx + CELL / 2, cy + CELL - (isEq ? 16 : 6));
  });

  // ── Vertical divider ──────────────────────────────────────────────────
  const divX = DETAIL_X - 20;
  ctx.strokeStyle = '#c8a96e33';
  ctx.lineWidth   = 1;
  ctx.beginPath();
  ctx.moveTo(divX, 106); ctx.lineTo(divX, CH - 44);
  ctx.stroke();

  // ── Detail Pane ───────────────────────────────────────────────────────
  const selId  = inv[State.inventorySelected];
  const selDef = selId ? ITEMS[selId] : null;

  if (selDef) {
    let dy = GRID_Y;

    // Icon large
    ctx.font      = '48px serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fff';
    ctx.shadowColor = '#c8a96e66';
    ctx.shadowBlur  = 12;
    ctx.fillText(selDef.icon, DETAIL_X, dy + 44);
    ctx.shadowBlur  = 0;

    // Name
    dy += 60;
    ctx.font      = 'bold 14px Cinzel,Georgia,serif';
    ctx.fillStyle = '#c8a96e';
    ctx.fillText(selDef.name, DETAIL_X, dy);

    // Quest item badge
    if (QUEST_ITEMS.has(selId)) {
      dy += 18;
      ctx.font      = '13px Cinzel,Georgia,serif';
      ctx.fillStyle = '#aa8833';
      ctx.fillText('[ Quest Item ]', DETAIL_X, dy);
    }

    // Stats
    dy += 24;
    ctx.font      = '14px Cinzel,Georgia,serif';
    ctx.fillStyle = '#ddd';
    const stats = [];
    if (selDef.damage !== undefined)          stats.push(`Damage: ${selDef.damage}`);
    if (selDef.reach  !== undefined)          stats.push(`Reach: ${selDef.reach}px`);
    if (selDef.parryBonus !== undefined)      stats.push(`Parry window: +${selDef.parryBonus} frames`);
    if (selDef.damageReduction !== undefined) stats.push(`Damage reduction: ${selDef.damageReduction * 100}%`);
    if (selDef.hpBonus !== undefined)         stats.push(`Max HP: +${selDef.hpBonus}`);

    stats.forEach(s => {
      ctx.fillStyle = '#44aaff';
      ctx.fillText('◆ ' + s, DETAIL_X, dy);
      dy += 16;
    });

    // Description
    dy += 8;
    ctx.font      = '13px Cinzel,Georgia,serif';
    ctx.fillStyle = '#888';
    // Word-wrap description
    const words   = selDef.desc.split(' ');
    let   line    = '';
    for (const word of words) {
      const test = line ? line + ' ' + word : word;
      if (ctx.measureText(test).width > DETAIL_W - 10) {
        ctx.fillText(line, DETAIL_X, dy);
        dy  += 14;
        line = word;
      } else {
        line = test;
      }
    }
    if (line) { ctx.fillText(line, DETAIL_X, dy); dy += 14; }

    // Action hint
    if (!QUEST_ITEMS.has(selId) && selDef.damage !== undefined) {
      dy += 14;
      const isAlreadyEq = selId === eqId;
      ctx.font      = '13px Cinzel,Georgia,serif';
      ctx.fillStyle = isAlreadyEq ? '#ff8844' : '#c8a96e';
      ctx.fillText(
        isAlreadyEq
          ? (selId === 'sword_base' ? '✓ Equipped (base weapon)' : '[E] Unequip → switch to Sword')
          : '[E] Equip',
        DETAIL_X, dy
      );
    } else if (!QUEST_ITEMS.has(selId) && selDef.damage === undefined && !selDef.consumable && !selDef.isHead) {
      dy += 14;
      ctx.font = '13px Cinzel,Georgia,serif';
      ctx.fillStyle = '#666';
      ctx.fillText('[ Passive — always active ]', DETAIL_X, dy);
    }
  } else if (inv.length === 0) {
    ctx.font      = '15px Cinzel,Georgia,serif';
    ctx.fillStyle = '#444';
    ctx.textAlign = 'left';
    ctx.fillText('Your inventory is empty.', DETAIL_X, GRID_Y + 30);
    ctx.fillText('Explore the world to', DETAIL_X, GRID_Y + 48);
    ctx.fillText('find items.', DETAIL_X, GRID_Y + 64);
  }

  // ── Bottom bar ────────────────────────────────────────────────────────
  const KEY_DATA = [
    { zone:'fire',   icon:'🔥', name:'Embers',  color:'#ff6600' },
    { zone:'water',  icon:'🌊', name:'Abyss',   color:'#1166ee' },
    { zone:'air',    icon:'🌬', name:'Winds',   color:'#44aadd' },
    { zone:'plants', icon:'🌿', name:'Roots',   color:'#33cc55' },
  ];
  const DIVINE_DATA = [
    { id:'lance_divine',  icon:'🔱', name:'Lance',  color:'#ffd700' },
    { id:'shield_divine', icon:'🛡️', name:'Shield', color:'#88aaff' },
    { id:'armor_divine',  icon:'⚜️', name:'Armor',  color:'#c0c0ff' },
    { id:'lunar_artifact',icon:'🌙', name:'Moon',   color:'#ddeeff' },
  ];

  ctx.strokeStyle = '#c8a96e33'; ctx.lineWidth = 1;
  const bottomY = CH - 80;
  ctx.beginPath(); ctx.moveTo(GRID_X, bottomY); ctx.lineTo(CW - 44, bottomY); ctx.stroke();

  // Dungeon Keys
  ctx.font = '16px Cinzel,Georgia,serif'; ctx.fillStyle = '#666'; ctx.textAlign = 'left';
  ctx.fillText('DUNGEON KEYS:', GRID_X, bottomY + 14);
  KEY_DATA.forEach((k, i) => {
    const hasKey = FLAGS.dungeonKeys.has(k.zone);
    const kx = GRID_X + 100 + i * 72;
    ctx.font = '14px serif'; ctx.fillStyle = hasKey ? k.color : '#2a2a2a';
    ctx.textAlign = 'center';
    if (hasKey) { ctx.shadowColor = k.color; ctx.shadowBlur = 6; }
    ctx.fillText(k.icon, kx, bottomY + 16);
    ctx.shadowBlur = 0;
    ctx.font = '15px Cinzel,Georgia,serif';
    ctx.fillStyle = hasKey ? k.color : '#333';
    ctx.fillText(k.name, kx, bottomY + 27);
  });

  // Divine Weapons
  ctx.font = '16px Cinzel,Georgia,serif'; ctx.fillStyle = '#666'; ctx.textAlign = 'left';
  ctx.fillText('DIVINE WEAPONS:', GRID_X, bottomY + 44);
  DIVINE_DATA.forEach((d, i) => {
    const has = FLAGS.inventory.includes(d.id);
    const dx = GRID_X + 112 + i * 72;
    ctx.font = '14px serif'; ctx.fillStyle = has ? d.color : '#2a2a2a';
    ctx.textAlign = 'center';
    if (has) { ctx.shadowColor = d.color; ctx.shadowBlur = 8; }
    ctx.fillText(d.icon, dx, bottomY + 46);
    ctx.shadowBlur = 0;
    ctx.font = '15px Cinzel,Georgia,serif';
    ctx.fillStyle = has ? d.color : '#333';
    ctx.fillText(d.name, dx, bottomY + 57);
  });

  // Right side: boss heads + keybinds
  const headCount = ['fire','water','air','plants'].filter(z => FLAGS.bossKilled[z]).length;
  const divineCount = FLAGS.divineCount ?? 0;
  ctx.textAlign = 'right'; ctx.font = '16px Cinzel,Georgia,serif';
  ctx.fillStyle = '#c8a96e88';
  ctx.fillText(`Elemental Heads: ${headCount}/4   |   Divine Weapons: ${divineCount}/4`, CW - 44, bottomY + 14);

  // Keybind reference
  ctx.fillStyle = '#555';
  ctx.fillText('← → Move  |  W/↑ Jump  |  Shift Dash  |  Space Attack  |  K Parry  |  E Interact / Rest  |  R Heal HP  |  T Heal Mana', CW - 44, bottomY + 57);

  ctx.textAlign = 'left';
}
