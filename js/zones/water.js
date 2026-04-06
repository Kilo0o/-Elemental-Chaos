// zones/water.js — The Sunken Realm
import { GY, GH, UGY, UGH, ZBOT, sol, plat, wall, ramp } from '../constants.js';

// Visual-only column marker: zero-height plat so renderer can draw it but player passes through
const col  = (x, topY) => ({ x: x - 8, y: topY, w: 16, h: 0, _col: true, _topY: topY, solid: false });
// Stone arch keystone (one-way landing platform)
const arch = (x, y, w = 120) => plat(x - w / 2, y, w);
// Tilted stone slab
const slab = (x, leftY, w, rise) => ramp(x, leftY, w, rise, 16);

export default {
  id: 'water',
  name: 'The Sunken Realm',
  icon: '🌊',
  mapPos: { col: 0, row: 1 },
  w: 8000,
  h: ZBOT,
  sky: ['#020c1a', '#061e38', '#0a2c50'],
  acc: '#44ccee',
  gc: '#0a2840',
  pc: '#0e3850',
  bc: '#1a7899',
  lore: 'A drowned city. The deep currents carry voices from the dead.',
  spawn: { x: 200, y: GY },

  // Background wave surface Y
  waterLine: GY - 220,

  bubbleStreamX: [480, 880, 1440, 2080, 2760, 3520, 4280, 5040, 5720, 6440],
  seaweedX:      [360, 720, 1200, 1840, 2560, 3280, 4040, 4800, 5560, 6280],

  portals: [
    { x: 0, y: GY - 220, w: 60, h: 220, to: 'cathedral', tx: 100, ty: GY,
      label: 'The Cathedral', color: '#c8a96e', dir: 'left', interact: true },
    { x: 7940, y: GY - 220, w: 60, h: 220, to: 'plants', tx: 400, ty: GY,
      label: 'Zone Nature', color: '#33cc55', dir: 'right', interact: true, bossRequired: 'water' },
    { x: 3200, y: UGY - 100, w: 60, h: 220, to: 'dungeon_water', tx: 120, ty: 750,
      label: 'Sanctuaire du Golem', color: '#1166ee', dir: 'right', interact: true, keyRequired: 'water' }
  ],

  bossRoomSpawn: { x: 6380, y: GY },

  plats: [
    wall(-40, 0, ZBOT),
    wall(8000, 0, ZBOT),
    sol(0, UGY, 8000, UGH),
    wall(0, GY + GH, UGY - GY - GH),
    wall(8000 - 40, GY + GH, UGY - GY - GH),
    // Underground access shaft: gap in left side wall at x=3100–3200 (no wall here)
    // Covered by sol(3180, UGY-20, 100, 20) landing platform below
    sol(3180, UGY - 20, 100, 20),

    // ══════════════════════════════════════════════════════════
    // SECTION 1 — COASTAL RUINS (x 0–800)
    // ══════════════════════════════════════════════════════════
    sol(0, GY, 500, GH),               // entry ground
    col(580, GY - 380),                // decorative column (passable)
    arch(580, GY - 380),               // arch top platform
    slab(400, GY, 220, -110),          // tilted ruin slab ↗
    plat(620, GY - 110, 160),          // ledge above waterline
    col(720, GY - 340),                // decorative column (passable)
    arch(720, GY - 340),

    // ══════════════════════════════════════════════════════════
    // SECTION 2 — FIRST DIVE (x 700–1400)
    // ══════════════════════════════════════════════════════════
    slab(800,  GY - 110, 200, 80),     // rubble slopes down ↘
    plat(1000, GY - 30,  120),         // just below waterline
    slab(1120, GY - 30,  180, 50),     // deeper ↘
    plat(1300, GY + 20,  120),         // deeply submerged (near ground)
    col(1380, GY - 260),               // tall column (passable)
    arch(1380, GY - 260, 140),

    // ══════════════════════════════════════════════════════════
    // SECTION 3 — SUBMERGED CATHEDRAL HALL (x 1200–2200)
    // ══════════════════════════════════════════════════════════
    sol(1200, GY, 160, GH),
    plat(1420, GY - 70,  180),
    plat(1660, GY - 120, 160),
    plat(1860, GY - 60,  180),
    plat(2060, GY - 100, 160),
    slab(1500, GY - 360, 200, 80),     // ceiling rubble ↘
    slab(1760, GY - 320, 180, -70),    // ceiling slab ↗
    col(1600, GY - 420),  arch(1600, GY - 420, 120),
    col(1960, GY - 380),  arch(1960, GY - 380, 120),
    sol(2200, GY, 120, GH),

    // ══════════════════════════════════════════════════════════
    // SECTION 4 — ASCENT TO SURFACE (x 2200–2900)
    // ══════════════════════════════════════════════════════════
    slab(2320, GY - 30,  220, -120),   // broken floor rising ↗
    plat(2540, GY - 150, 160),
    slab(2700, GY - 150, 180, -90),    // keep rising ↗
    plat(2880, GY - 240, 180),         // above waterline
    col(2960, GY - 460),  arch(2960, GY - 460, 140),
    slab(3040, GY - 250, 200, -80),    // exposed ramp ↗
    plat(3240, GY - 330, 200),

    // ══════════════════════════════════════════════════════════
    // SECTION 5 — HIGH COASTAL RUINS (x 2880–3800)
    // Underground gap: x=3220–3400 (no ground sol here — player can drop to underground)
    // ══════════════════════════════════════════════════════════
    plat(3440, GY - 380, 190),
    slab(3630, GY - 380, 200, 120),    // descent ↘
    plat(3830, GY - 260, 170),
    col(3700, GY - 500),  arch(3700, GY - 500, 150),
    col(4000, GY - 460),
    sol(3040, GY, 180, GH),            // ground island (underground gap: 3220–3400)
    sol(3400, GY, 120, GH),            // ground resumes at 3400

    // ══════════════════════════════════════════════════════════
    // SECTION 6 — SECOND DEEP DIVE (x 3800–5200)
    // ══════════════════════════════════════════════════════════
    slab(4000, GY - 260, 220, 160),    // cascade down ↘
    plat(4220, GY - 100, 140),
    slab(4360, GY - 100, 180, 80),     // deeper ↘
    plat(4540, GY + 15,  120),         // deepest point
    sol(4540, GY, 200, GH),            // flooded vault floor
    plat(4780, GY + 10,  140),
    slab(4920, GY, 200, -100),         // rising ↗
    plat(5120, GY - 100, 160),
    slab(5280, GY - 100, 200, -140),   // faster ascent ↗
    plat(5480, GY - 240, 180),         // back above waterline

    // ══════════════════════════════════════════════════════════
    // SECTION 7 — FINAL APPROACH (x 5480–6600)
    // ══════════════════════════════════════════════════════════
    col(5600, GY - 480),  arch(5600, GY - 480, 160),
    plat(5700, GY - 310, 190),
    slab(5890, GY - 300, 180, -60),    // gentle incline ↗
    plat(6070, GY - 360, 180),
    col(6200, GY - 500),  arch(6200, GY - 500, 150),
    slab(6250, GY - 360, 200, 120),    // descent to ground ↘
    sol(6450, GY, 400, GH),            // approach to boss

    sol(3820, GY, 140, GH),            // mid-zone ground island
    sol(5500, GY, 180, GH),            // late-zone ground island

    // ══════════════════════════════════════════════════════════
    // Underground section
    // ══════════════════════════════════════════════════════════
    plat(200,  UGY - 120, 200), plat(580,  UGY - 170, 190),
    plat(960,  UGY - 120, 200), plat(1340, UGY - 160, 190),
    plat(1760, UGY - 120, 200), plat(2160, UGY - 160, 190),
    plat(2560, UGY - 120, 200), plat(2960, UGY - 150, 190),
    plat(3400, UGY - 120, 200), plat(3820, UGY - 160, 190),
    plat(4260, UGY - 120, 200), plat(4680, UGY - 160, 190),

    // ══════════════════════════════════════════════════════════
    // BOSS ANTEROOM + ROOM
    // ══════════════════════════════════════════════════════════
    sol(6600, 0, 40, 500),
    Object.assign(sol(6600, 500, 40, 250), { _anteroomGate: true, solid: true }),
    sol(6600, 750, 40, 370),
    sol(6960, 0, 40, 500),
    Object.assign(sol(6960, 500, 40, 250), { _bossGate: true, solid: true }),
    sol(6960, 750, 40, 370),
    // Boss room — solid drowned-floor with submerged slabs for terrain
    sol(7000, GY, 1000, GH),           // solid floor for boss fight
    slab(7060, GY, 200, -80),          // rising slab ↗
    plat(7260, GY - 80,  160),
    slab(7460, GY - 80,  200, 80),     // descending slab ↘
    plat(7660, GY,       160),
    slab(7860, GY, 120, -60),          // gentle rise ↗
  ],
};
