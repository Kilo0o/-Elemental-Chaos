// moonfire.js - Bonfire-style rest points. Heal + refill, enemies respawn.
// Internal JS identifier: BONFIRE_DATA / bonfires (the mechanic)
// Display name shown to player: "Moonfire" (the in-world name)

import { P, State } from './state.js';
import { FLAGS }    from './gameflags.js';
import { isInteract, Prev } from './input.js';
import { ZONES } from './zones/zones.js';

// GY = 700. NPC_Y = GY - 44 = 656.  Dungeon FLOOR = 750.
// All y values are explicit - no null runtime-resolve for zone-specific placements.
// Format: { x, y }  where y is player FEET position (same coord as P.y).

const BONFIRE_DATA = {
  // ── Hub ────────────────────────────────────────────────────────────────────
  cathedral:      [{ x: 1200, y: 700 }],          // on main ground (GY=700)

  // ── Secret zones ───────────────────────────────────────────────────────────
  ruins:          [{ x: 200,  y: 440 }],           // on sol(0, GY-260, 300) - elevated left district

  // ── Elemental zones ────────────────────────────────────────────────────────
  // Fire: #1 on foothills ground sol(780, GY, 280), #2 on magma core sol(5540, GY, 180)
  fire:           [{ x: 900,  y: 700 }, { x: 5600, y: 700 }],

  // Water: #1 on sunken hall sol(1200, GY, 160), #2 on flooded vault sol(4540, GY, 200)
  water:          [{ x: 1260, y: 700 }, { x: 4620, y: 700 }],

  // Air: #1 on sky-island sol(100, GY, 440), #2 on cloud plat(4200, GY-130, 160) y=GY-130=570
  air:            [{ x: 300,  y: 700 }, { x: 4260, y: 570 }],

  // Plants: #1 on entry grove sol(0, GY, 640), #2 on deep root sol(3700, GY, 140)
  plants:         [{ x: 400,  y: 700 }, { x: 3750, y: 700 }],

  // Chaos: on first intact ground island (groundSlabs leaves x=0-400 intact)
  chaos:          [{ x: 200,  y: 700 }],

  // ── Dungeons (FLOOR = 750 for all) ─────────────────────────────────────────
  dungeon_fire:   [{ x: 600,  y: 750 }],
  dungeon_water:  [{ x: 600,  y: 750 }],
  dungeon_air:    [{ x: 600,  y: 750 }],
  dungeon_plants: [{ x: 600,  y: 750 }],
};

// Display name shown to the player (in-world lore name)
export const MOONFIRE_DISPLAY_NAME = 'Moonfire';

const INTERACT_RANGE = 60;

// Runtime lit-state persists across zone transitions via FLAGS
if (!FLAGS.bonfires) FLAGS.bonfires = {};  // { 'fire_0': true, ... }

export function getMoonfires(zoneId) {
  const defs = BONFIRE_DATA[zoneId];
  if (!defs) return [];
  return defs.map((d, i) => ({
    id:  `${zoneId}_${i}`,
    x:   d.x,
    y:   d.y,
    lit: !!FLAGS.bonfires[`${zoneId}_${i}`],
  }));
}

export function updateMoonfires(zoneId, enemies) {
  if (State.dialogue || State.inventoryOpen) return enemies;

  const fires    = getMoonfires(zoneId);
  const interact = isInteract();

  for (const fire of fires) {
    const dx = Math.abs(P.x - fire.x);
    const dy = Math.abs(P.y - fire.y);
    if (dx > INTERACT_RANGE || dy > 80) continue;

    if (interact && !Prev._bonfireInteract) {
      Prev._bonfireInteract = true;
      _restAtFire(fire);
      return enemies;
    }
  }
  if (!interact) Prev._bonfireInteract = false;

  return enemies;
}

function _restAtFire(fire) {
  const wasLit = !!FLAGS.bonfires[fire.id];
  FLAGS.bonfires[fire.id] = true;

  P.hp      = P.maxHp;
  P.mana    = P.maxMana;
  P.stamina = P.maxStamina;
  P.hpFlash   = 20;
  P.manaFlash = 20;

  if (!wasLit) {
    State.dialogue = {
      lines: [
        '[ The Moonfire catches. ]',
        '[ The Accord Primordial describes the fifth element as a light that reaches where the others cannot - below grief, below the places fire will not warm and water will not reach and wind will not carry and roots will not grow. ]',
        '[ The world called it moonlight because they did not have a better word for it yet. ]',
        '[ Rest. The world continues when you are ready. ]',
      ],
      index: 0,
      speaker: `[ ${MOONFIRE_DISPLAY_NAME} ]`,
    };
  } else {
    State.dialogue = {
      lines: [
        '[ The Moonfire holds. ]',
        '[ The Chaos does not stay quiet. What you cleared has returned. ]',
        '[ You are restored. That is what this is for. ]',
      ],
      index: 0,
      speaker: `[ ${MOONFIRE_DISPLAY_NAME} ]`,
    };
  }
}
