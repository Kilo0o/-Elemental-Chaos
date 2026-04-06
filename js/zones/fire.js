// zones/fire.js — The Flame Realm: you CLIMB a volcano, cross the crater, descend to the magma core
// Structure: ground approach → zigzag ascent up the volcanic face (ramps + ledges)
//            → crater rim (highest point, GY-480) → descend into magma core → boss deep below

import { GY, GH, UGY, UGH, ZBOT, sol, plat, wall, ramp } from '../constants.js';

// Narrow spire rising from the lava sea
const spire = (x, topY) => sol(x - 8, topY, 16, GY + GH - topY);

export default {
  id: 'fire',
  name: 'The Flame Realm',
  icon: '🔥',
  mapPos: { col: 0, row: 2 },
  w: 8000,
  h: ZBOT,
  sky: ['#050100', '#140400', '#280a00'],
  acc: '#ff6600',
  gc: '#200700',
  pc: '#331000',
  bc: '#992200',
  lore: 'Eternal volcanoes. The divine flame consumes everything — even memory.',
  spawn: { x: 140, y: GY },

  // Lava pool positions for background glow renderer (gaps in ground layer)
  lavaGaps: [
    { x: 560,  w: 220 },   // foothills gap
    { x: 1060, w: 180 },   // first ascent ledge gap
    { x: 2100, w: 280 },   // mid-ascent
    { x: 3200, w: 320 },   // crater approach lava river
    { x: 4400, w: 260 },   // descent gap
    { x: 5200, w: 340 },   // magma core lava lake
    { x: 6200, w: 180 },   // boss approach
  ],

  portals: [
    { x: 0, y: GY - 220, w: 60, h: 220, to: 'cathedral', tx: 460, ty: UGY,
      label: 'The Cathedral', color: '#c8a96e', dir: 'left', interact: true },
    { x: 7940, y: GY - 220, w: 60, h: 220, to: 'water', tx: 400, ty: GY,
      label: "Zone de l'Eau", color: '#1166ee', dir: 'right', interact: true, bossRequired: 'fire' },
    { x: 3500, y: UGY - 100, w: 60, h: 220, to: 'dungeon_fire', tx: 120, ty: 750,
      label: 'Tombeau du Serpent', color: '#ff4400', dir: 'right', interact: true, keyRequired: 'fire' }
  ],

  bossRoomSpawn: { x: 6380, y: GY },

  plats: [
    wall(-40, 0, ZBOT),
    wall(8000, 0, ZBOT),
    sol(0, UGY, 8000, UGH),
    wall(0, GY + GH, UGY - GY - GH),
    wall(8000 - 40, GY + GH, UGY - GY - GH),
    sol(3480, UGY - 20, 100, 20),

    // ═══════════════════════════════════════════════════════
    // SECTION 1 — FOOTHILLS (x 0–800): ground approach, first lava pool
    // ═══════════════════════════════════════════════════════
    sol(0, GY, 560, GH),               // solid ground
    sol(780, GY, 280, GH),             // island after first lava gap
    spire(720, GY - 55),               // spire in the lava gap
    ramp(780, GY, 200, -60),           // gentle start of the climb ↗
    // small ledge then ramp continues
    plat(1000, GY - 70, 120),

    // ═══════════════════════════════════════════════════════
    // SECTION 2 — THE ASCENT (x 800–3200): zigzag up the volcano face
    //   Alternating: steep ramp ↗ → small rocky ledge → gap → repeat
    //   Peak is at GY-480 around x=2800
    // ═══════════════════════════════════════════════════════

    // --- First climb tier (GY-60 → GY-170) ---
    ramp(1080, GY - 60, 240, -110),    // steep volcanic face ↗
    plat(1320, GY - 170, 130),         // ledge
    sol(1320, GY - 170, 130, GY - 170 + GH), // solid column below ledge
    plat(1500, GY - 100, 110),         // lower rest ledge (gap in ground)
    ramp(1610, GY - 100, 200, -90),    // continue up ↗
    plat(1810, GY - 190, 140),

    // --- Second climb tier (GY-190 → GY-300) ---
    ramp(2000, GY - 190, 220, -110),   // bigger face ↗
    plat(2220, GY - 300, 120),
    // lava gap below (visual) - hop across spires
    spire(2360, GY - 80),
    spire(2460, GY - 60),
    plat(2500, GY - 300, 130),
    ramp(2630, GY - 300, 200, -100),   // keep climbing ↗
    plat(2830, GY - 400, 160),

    // --- Third climb tier (GY-400 → crater rim GY-480) ---
    ramp(3040, GY - 400, 160, -80),    // near-vertical face ↗
    plat(3200, GY - 480, 200),         // CRATER RIM — highest point
    // lava lake visible far below (visual gap x=3200)
    spire(3420, GY - 160),
    spire(3520, GY - 200),

    // ═══════════════════════════════════════════════════════
    // SECTION 3 — CRATER CROSSING (x 3200–4000): horizontal at altitude
    //   Cross the crater mouth, lava river below
    // ═══════════════════════════════════════════════════════
    plat(3400, GY - 460, 180),
    plat(3630, GY - 440, 160),
    plat(3840, GY - 460, 140),
    // Crater's other edge
    sol(3980, GY - 480, 160, 480),     // solid inner crater wall (right side)
    plat(4000, GY - 480, 200),         // lip of crater

    // ═══════════════════════════════════════════════════════
    // SECTION 4 — DESCENT (x 4000–5200): into the magma core
    //   Steep descending ramps — falling into the volcano's heart
    // ═══════════════════════════════════════════════════════
    ramp(4200, GY - 480, 220, 140),    // steep descent ↘
    plat(4420, GY - 340, 130),
    ramp(4600, GY - 340, 200, 120),    // continue descent ↘
    plat(4800, GY - 220, 120),
    ramp(4970, GY - 220, 180, 100),    // deeper still ↘
    plat(5150, GY - 120, 110),
    spire(5260, GY - 80),              // lava lake spire
    spire(5350, GY - 100),
    plat(5480, GY - 120, 130),         // MAGMA CORE FLOOR
    // Long lava lake crossing (x=5200-5540)
    sol(5540, GY, 180, GH),

    // ═══════════════════════════════════════════════════════
    // SECTION 5 — MAGMA CORE INTERIOR (x 5540–6500): low and dangerous
    //   Rocky floor with lava pits, close to ground level
    // ═══════════════════════════════════════════════════════
    sol(5540, GY, 300, GH),
    sol(5840, GY - 50, 100, GH + 50),  // rocky hump
    ramp(5940, GY - 50, 160, 50),      // ramp back to ground ↘
    sol(6100, GY, 180, GH),
    // lava pit 6280-6460
    plat(6340, GY - 80, 100),          // stepping stone over final pit
    sol(6460, GY, 400, GH),            // solid ground to boss room

    // ═══════════════════════════════════════════════════════
    // Underground section
    // ═══════════════════════════════════════════════════════
    plat(200,  UGY - 100, 200), plat(550, UGY - 160, 180),
    plat(900,  UGY - 110, 200), plat(1280, UGY - 150, 180),
    plat(1650, UGY - 110, 200), plat(2020, UGY - 160, 190),
    plat(2380, UGY - 110, 200), plat(2760, UGY - 140, 180),
    plat(3150, UGY - 110, 200), plat(3550, UGY - 150, 190),
    plat(3900, UGY - 110, 200), plat(4280, UGY - 160, 180),

    // ═══════════════════════════════════════════════════════
    // BOSS ANTEROOM
    // ═══════════════════════════════════════════════════════
    sol(6600, 0, 40, 500),
    Object.assign(sol(6600, 500, 40, 250), { _anteroomGate: true, solid: true }),
    sol(6600, 750, 40, 370),
    sol(6960, 0, 40, 500),
    Object.assign(sol(6960, 500, 40, 250), { _bossGate: true, solid: true }),
    sol(6960, 750, 40, 370),
    // Boss room — solid volcanic floor + ramp terrain so no void deaths
    sol(7000, GY, 1000, GH),           // solid floor for entire boss room
    ramp(7100, GY, 200, -120),         // volcanic rise ↗
    plat(7300, GY - 120, 160),
    ramp(7500, GY - 120, 180, 100),    // drop back down ↘
    plat(7700, GY - 20, 160),
    ramp(7860, GY - 20, 140, -100),    // final rise ↗
  ],
};
