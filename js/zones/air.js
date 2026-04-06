// zones/air.js — The Storm Realm: pure sky traversal, no ground, all cloud islands
import { GY, GH, UGY, UGH, ZBOT, sol, plat, wall } from '../constants.js';

const cloud = (x, y, w) => plat(x, y, w, 22);  // thicker for better landing feel

export default {
  id: 'air',
  name: 'The Storm Realm',
  icon: '🌬',
  mapPos: { col: 1, row: 0 },
  w: 8000,
  h: ZBOT,
  sky: ['#6aaedc', '#9ecce8', '#c8e8ff'],
  acc: '#5599cc',
  gc: '#2a3c4c',
  pc: '#3a5060',
  bc: '#4488bb',
  lore: 'Endless skies. Floating islands drift where kingdoms once stood.',
  spawn: { x: 260, y: GY - 28 },

  // Cloud island visual data (matches collision plats below)
  cloudIslands: [
    { x: 100,  y: GY,      w: 440 },  // spawn island
    // GY-level outposts (neutral spirit + target enemies)
    { x: 920,  y: GY,      w: 180 },
    { x: 2200, y: GY,      w: 160 },
    { x: 4400, y: GY,      w: 170 },
    // Elevated islands (general enemy spawns)
    { x: 1700, y: GY - 180, w: 180 },
    { x: 3100, y: GY - 200, w: 160 },
    { x: 5200, y: GY - 160, w: 180 },
    // Cloud traversal platforms
    { x: 630,  y: GY - 60,  w: 200 }, { x: 880,  y: GY - 140, w: 180 },
    { x: 1110, y: GY - 230, w: 190 }, { x: 1360, y: GY - 130, w: 170 },
    { x: 1580, y: GY - 240, w: 200 }, { x: 1840, y: GY - 340, w: 180 },
    { x: 2060, y: GY - 200, w: 160 }, { x: 2270, y: GY - 310, w: 170 },
    { x: 2500, y: GY - 420, w: 190 }, // near top of zone
    // Storm cluster — rapid short hops, more vertical
    { x: 2750, y: GY - 280, w: 120 }, { x: 2920, y: GY - 380, w: 110 },
    { x: 3060, y: GY - 270, w: 130 }, { x: 3230, y: GY - 180, w: 120 },
    { x: 3390, y: GY - 310, w: 115 }, { x: 3540, y: GY - 430, w: 125 },
    // Descent + cross section
    { x: 3740, y: GY - 340, w: 170 }, { x: 3970, y: GY - 210, w: 180 },
    { x: 4200, y: GY - 130, w: 160 }, { x: 4400, y: GY - 250, w: 170 },
    { x: 4620, y: GY - 380, w: 160 }, { x: 4830, y: GY - 460, w: 180 },
    // Descent back toward ground level
    { x: 5060, y: GY - 310, w: 165 }, { x: 5280, y: GY - 180, w: 175 },
    { x: 5500, y: GY - 290, w: 160 }, { x: 5720, y: GY - 400, w: 170 },
    { x: 5960, y: GY - 280, w: 165 }, { x: 6190, y: GY - 160, w: 175 },
  ],

  portals: [
    { x: 0,    y: GY - 220, w: 60, h: 220, to: 'cathedral', tx: 560, ty: GY,
      label: 'The Cathedral', color: '#c8a96e', dir: 'left', interact: true },
    { x: 7940, y: GY - 220, w: 60, h: 220, to: 'fire', tx: 400, ty: GY,
      label: 'Zone du Feu', color: '#ff6600', dir: 'right', interact: true, bossRequired: 'air' },
    { x: 3800, y: UGY - 100, w: 60, h: 220, to: 'dungeon_air', tx: 120, ty: 750,
      label: 'Nid du Dragon', color: '#44aadd', dir: 'right', interact: true, keyRequired: 'air' },
  ],

  bossRoomSpawn: { x: 6380, y: GY },

  plats: [
    wall(-40, 0, ZBOT),
    wall(8000, 0, ZBOT),

    // Spawn island — large grassy sky platform
    sol(100,  GY,       440, GH),

    // ── Sky islands at GY level — neutral spirit + target enemies anchor here ──
    // Must be at y=GY so the neutral mob spawner finds them (it filters p.y >= GY-20)
    sol(920,  GY,       180, GH),   // hawk outpost — early zone
    sol(2200, GY,       160, GH),   // mid-zone island
    sol(4400, GY,       170, GH),   // late-zone island

    // ── Floating sky islands at altitude (enemy spawn points, varied heights) ──
    sol(1700, GY - 180, 180, GH),
    sol(3100, GY - 200, 160, GH),
    sol(5200, GY - 160, 180, GH),

    // Cloud island traversal (no flat ground — it's all sky!)
    cloud(630,  GY - 60,  200), cloud(880,  GY - 140, 180),
    cloud(1110, GY - 230, 190), cloud(1360, GY - 130, 170),
    cloud(1580, GY - 240, 200), cloud(1840, GY - 340, 180),
    cloud(2060, GY - 200, 160), cloud(2270, GY - 310, 170),
    cloud(2500, GY - 420, 190),
    // Storm cluster — tight, high-pressure section
    cloud(2750, GY - 280, 120), cloud(2920, GY - 380, 110),
    cloud(3060, GY - 270, 130), cloud(3230, GY - 180, 120),
    cloud(3390, GY - 310, 115), cloud(3540, GY - 430, 125),
    // Cross section
    cloud(3740, GY - 340, 170), cloud(3970, GY - 210, 180),
    cloud(4200, GY - 130, 160), cloud(4400, GY - 250, 170),
    cloud(4620, GY - 380, 160), cloud(4830, GY - 460, 180),
    // Final approach
    cloud(5060, GY - 310, 165), cloud(5280, GY - 180, 175),
    cloud(5500, GY - 290, 160), cloud(5720, GY - 400, 170),
    cloud(5960, GY - 280, 165), cloud(6190, GY - 160, 175),

    // Underground storm layer
    sol(0, UGY, 8000, UGH),
    wall(0, GY + GH, UGY - GY - GH),
    wall(8000 - 40, GY + GH, UGY - GY - GH),
    sol(3780, UGY - 20, 100, 20),
    // Underground platforms
    plat(80,  UGY - 100, 240), plat(420, UGY - 160, 200),
    plat(740, UGY - 100, 220), plat(1080, UGY - 150, 200),
    plat(1380, UGY - 100, 240), plat(1700, UGY - 160, 200),
    plat(2020, UGY - 100, 220), plat(2360, UGY - 140, 200),
    plat(2680, UGY - 100, 240), plat(3000, UGY - 160, 200),
    plat(3320, UGY - 100, 220), plat(3640, UGY - 150, 200),
    plat(4000, UGY - 100, 240), plat(4340, UGY - 160, 200),

    // Boss anteroom
    sol(6640, GY, 320, GH),
    sol(6600, 0, 40, 500),
    Object.assign(sol(6600, 500, 40, 250), { _anteroomGate: true, solid: true }),
    sol(6600, 750, 40, 370),
    sol(6960, 0, 40, 500),
    Object.assign(sol(6960, 500, 40, 250), { _bossGate: true, solid: true }),
    sol(6960, 750, 40, 370),
    // Boss room: cloud islands + solid floor so it's not instant death
    sol(7000, GY, 1000, GH),           // solid sky-island floor for boss fight
    cloud(7100, GY - 160, 160), cloud(7340, GY - 320, 180),
    cloud(7600, GY - 180, 160), cloud(7820, GY - 340, 130),
    cloud(7200, GY - 460, 150),
  ],
};
