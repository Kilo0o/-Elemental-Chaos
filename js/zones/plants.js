// zones/plants.js — The Root Realm
// Structure: hollow tree shafts you climb INSIDE alternate with open canopy traversal
// Diagonal root ramps, narrow bark walls, wide open gaps between tree trunks

import { GY, GH, UGY, UGH, ZBOT, sol, plat, wall, ramp } from '../constants.js';

// Hollow tree: thick bark walls that START above ground so the base is open.
// Player walks into the trunk gap freely at ground level, then climbs interior.
// x = center, h = total height above ground, gap = interior clear width
// baseOpen = how many px from ground the walls leave clear (player height ~44px)
function hollowTree(x, h, gap = 100, baseOpen = 90) {
  const wallW = 28;
  const left  = x - gap / 2 - wallW;
  const right = x + gap / 2;
  return [
    sol(left,  GY - h, wallW, h - baseOpen),   // left bark wall — stops baseOpen px above ground
    sol(right, GY - h, wallW, h - baseOpen),   // right bark wall — same
  ];
}

// Interior platforms inside a hollow tree (at x=tree center, gap=100)
function treeInterior(cx, heights, gap = 100) {
  const w = gap - 8;
  return heights.map(dy => plat(cx - gap / 2 + 4, GY - dy, w));
}

// Thick angled root ramp
const rootRamp = (x, leftY, w, rise) => ramp(x, leftY, w, rise, 18);

export default {
  id: 'plants',
  name: 'The Root Realm',
  icon: '🌿',
  mapPos: { col: 2, row: 1 },
  w: 8000,
  h: ZBOT,
  sky: ['#010501', '#030b05', '#051007'],
  acc: '#33cc55',
  gc: '#071c0c',
  pc: '#0f2c16',
  bc: '#1e7730',
  lore: 'Ancient forest. The roots remember things the trees refuse to say.',
  spawn: { x: 160, y: GY },

  vinesX:        [140, 420, 960, 1300, 1960, 2620, 3280, 3940, 4600, 5260, 5920, 6580],
  mushroomsX:    [280, 620, 1100, 1760, 2440, 3120, 3800, 4480, 5160, 5840],
  trunksX:       [640, 1560, 2480, 3400, 4320, 5240, 6160],
  vineCurtainsX: [900, 1820, 2740, 3660, 4580, 5500],

  portals: [
    { x: 0, y: GY - 220, w: 60, h: 220, to: 'cathedral', tx: 4890, ty: GY,
      label: 'The Cathedral', color: '#c8a96e', dir: 'left', interact: true },
    { x: 7940, y: GY - 220, w: 60, h: 220, to: 'air', tx: 200, ty: GY,
      label: "Zone de l'Air", color: '#44aadd', dir: 'right', interact: true, bossRequired: 'plants' },
    { x: 3500, y: UGY - 100, w: 60, h: 220, to: 'dungeon_plants', tx: 120, ty: 750,
      label: 'Sanctuaire de la Lune', color: '#ddeeff', dir: 'right', interact: true, keyRequired: 'plants' }
  ],

  bossRoomSpawn: { x: 6380, y: GY },

  plats: [
    wall(-40, 0, ZBOT),
    wall(8000, 0, ZBOT),
    sol(0, UGY, 8000, UGH),
    wall(0, GY + GH, UGY - GY - GH),
    wall(8000 - 40, GY + GH, UGY - GY - GH),
    sol(3480, UGY - 20, 100, 20),

    // ══════════════════════════════════════════════════════
    // SECTION 1 — ENTRY GROVE (x 0–640): mossy open forest floor
    // ══════════════════════════════════════════════════════
    sol(0, GY, 640, GH),               // solid ground
    // diagonal exposed root ramps leading to trunk #1
    rootRamp(120, GY, 180, -45),       // root hump ↗
    plat(310, GY - 55, 120),           // mossy ledge
    rootRamp(440, GY - 45, 200, -30),  // another root angle ↗
    // short hop to get to the first tree
    plat(520, GY - 90, 120),

    // ══════════════════════════════════════════════════════
    // TREE #1 SHAFT (x 580–780): narrow hollow, climb up 400px
    // ══════════════════════════════════════════════════════
    ...hollowTree(690, 440, 100),
    ...treeInterior(690, [110, 230, 340, 420], 100),
    // Exit at the top — root branches go both directions at GY-440
    rootRamp(590,  GY - 440, 200, -40),  // branch ramp going left ↗ (outward)
    rootRamp(800,  GY - 440, 220,  50),  // branch ramp going right ↘

    // ══════════════════════════════════════════════════════
    // SECTION 2 — HIGH CANOPY RUN (x 780–1560): wide open at altitude ~GY-400
    // ══════════════════════════════════════════════════════
    plat(900,  GY - 400, 200),
    plat(1150, GY - 430, 180),
    plat(1370, GY - 400, 190),
    // Angled canopy limbs
    rootRamp(1020, GY - 420, 120, -30),
    rootRamp(1260, GY - 440, 100,  35),
    // OPTIONAL low shortcut on the ground (for players who didn't climb the tree)
    sol(820,  GY, 160, GH),
    sol(1050, GY, 120, GH),
    sol(1240, GY, 160, GH),
    // big gap at x=1400-1560 forces canopy or ramp usage

    // ══════════════════════════════════════════════════════
    // TREE #2 SHAFT (x 1480–1680): wider hollow, can also descend through it
    // ══════════════════════════════════════════════════════
    ...hollowTree(1580, 480, 110),
    ...treeInterior(1580, [130, 260, 380, 460], 110),
    rootRamp(1380, GY - 460, 230, 55),  // ramp from canopy INTO tree top ↘
    rootRamp(1700, GY - 460, 220, 40),  // ramp out the other side ↘

    // ══════════════════════════════════════════════════════
    // SECTION 3 — UNDERSTORY (x 1700–2480): mid-height, tangled roots
    //   Lower than canopy, more cluttered, root ramps everywhere
    // ══════════════════════════════════════════════════════
    sol(1700, GY, 140, GH),
    rootRamp(1840, GY, 180, -80),       // root bridge rising ↗
    plat(2020, GY - 80, 130),
    rootRamp(2150, GY - 80, 160, -80),  // steeper root ↗
    plat(2310, GY - 160, 110),
    rootRamp(2420, GY - 160, 160, -60), // climb higher ↗
    plat(2580, GY - 220, 150),
    // and back down via a sweeping root
    rootRamp(2740, GY - 220, 200, 120), // sweep back down ↘
    sol(2940, GY, 180, GH),

    // ══════════════════════════════════════════════════════
    // TREE #3 SHAFT (x 2400–2560): tall narrow, exit near canopy top
    // ══════════════════════════════════════════════════════
    ...hollowTree(2480, 500, 100),
    ...treeInterior(2480, [120, 260, 390, 480], 100),

    // ══════════════════════════════════════════════════════
    // SECTION 4 — CANOPY CROSSING #2 (x 2940–3400): open high altitude
    // ══════════════════════════════════════════════════════
    plat(2940, GY - 490, 210),          // top of tree #3, wide canopy
    plat(3200, GY - 460, 180),
    plat(3400, GY - 490, 200),
    rootRamp(3090, GY - 490, 100, -30), // angled canopy limb ↗
    rootRamp(3300, GY - 480, 90,  40),  // angled limb ↘
    // Ground below still accessible via gap hops
    sol(3000, GY, 200, GH),
    sol(3280, GY, 160, GH),

    // ══════════════════════════════════════════════════════
    // TREE #4 SHAFT — the GREAT OAK (x 3320–3480): tallest, 540px
    // ══════════════════════════════════════════════════════
    ...hollowTree(3400, 540, 110),
    ...treeInterior(3400, [130, 270, 400, 520], 110),
    // Big horizontal branches at top (diagonal outreach)
    rootRamp(3180, GY - 520, 280, 60),  // massive root arm going right ↘
    rootRamp(3530, GY - 520, 250, -50), // root arm going left ↗ (other side)

    // ══════════════════════════════════════════════════════
    // SECTION 5 — DEEP ROOT TANGLE (x 3700–5240): chaotic angled roots near ground
    // ══════════════════════════════════════════════════════
    sol(3700, GY, 140, GH),
    rootRamp(3840, GY, 220, -100),
    plat(4060, GY - 100, 100),
    rootRamp(4160, GY - 100, 200, -80),
    plat(4360, GY - 180, 120),
    rootRamp(4480, GY - 180, 180, 90),   // back down ↘
    plat(4660, GY - 90, 100),
    rootRamp(4760, GY - 90, 160, -120),
    plat(4920, GY - 210, 130),
    rootRamp(5050, GY - 210, 180, 110),  // sweep back down ↘
    sol(5230, GY, 160, GH),

    // ══════════════════════════════════════════════════════
    // TREE #5 SHAFT (x 5160–5320): medium height, boss approach side
    // ══════════════════════════════════════════════════════
    ...hollowTree(5240, 420, 100),
    ...treeInterior(5240, [115, 240, 360, 410], 100),
    rootRamp(5040, GY - 400, 250, 50),  // root bridge to next section ↘

    // ══════════════════════════════════════════════════════
    // SECTION 6 — APPROACH GROVE (x 5400–6600)
    // ══════════════════════════════════════════════════════
    sol(5400, GY, 200, GH),
    rootRamp(5600, GY, 180, -70),
    plat(5780, GY - 70, 160),
    rootRamp(5940, GY - 60, 200, -50),
    plat(6140, GY - 110, 160),
    sol(6300, GY, 360, GH),             // solid ground to boss anteroom

    // ══════════════════════════════════════════════════════
    // Underground cave root system
    // Gap at x=3483–3700 (between tree #4 right wall and sol(3700)): underground accessible here
    // ══════════════════════════════════════════════════════
    plat(200,  UGY - 110, 200), plat(560,  UGY - 160, 190),
    plat(920,  UGY - 110, 200), plat(1280, UGY - 150, 190),
    plat(1680, UGY - 110, 200), plat(2060, UGY - 160, 190),
    plat(2460, UGY - 110, 200), plat(2840, UGY - 140, 190),
    plat(3240, UGY - 110, 200), plat(3640, UGY - 150, 190),
    plat(4040, UGY - 110, 200), plat(4440, UGY - 160, 190),
    plat(4840, UGY - 110, 200), plat(5240, UGY - 140, 190),

    // ══════════════════════════════════════════════════════
    // BOSS ANTEROOM + ROOM
    // ══════════════════════════════════════════════════════
    sol(6600, 0, 40, 500),
    Object.assign(sol(6600, 500, 40, 250), { _anteroomGate: true, solid: true }),
    sol(6600, 750, 40, 370),
    sol(6960, 0, 40, 500),
    Object.assign(sol(6960, 500, 40, 250), { _bossGate: true, solid: true }),
    sol(6960, 750, 40, 370),
    // Boss room — solid root-covered forest floor, root ramp terrain
    sol(7000, GY, 1000, GH),           // solid floor for entire boss room
    rootRamp(7060, GY, 200, -110),     // root arch rises ↗
    plat(7260, GY - 110, 180),
    rootRamp(7480, GY - 110, 200, 110),// root arch descends ↘
    plat(7700, GY, 180),               // low ground platform
    rootRamp(7880, GY, 120, -80),      // final root hump ↗
  ],
};
