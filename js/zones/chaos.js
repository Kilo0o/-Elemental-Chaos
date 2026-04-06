// zones/chaos.js — The Chaos Realm: reality is breaking apart
// Structural concept: ground fractures into extreme diagonal shards,
// ceiling-hung platforms, floating islands at mid-height, and wild ramps
// that go both directions unpredictably. Nothing is at rest.

import { GY, GH, UGY, UGH, ZBOT, sol, plat, wall, groundSlabs, ramp } from '../constants.js';

// Ceiling-hung inverted platform
const ceilPlat = (x, fromTop, w) => plat(x, fromTop, w, 20);

// Reality shard — extreme angle ramp
const shard = (x, lY, w, rise) => ramp(x, lY, w, rise, 18);

export default {
  id: 'chaos',
  name: 'The Chaos Realm',
  icon: '🌑',
  mapPos: { col: 2, row: 0 },
  w: 8000,
  h: ZBOT,
  sky: ['#02000c', '#07001f', '#100040'],
  acc: '#aa44ff',
  gc: '#0e001e',
  pc: '#1c0038',
  bc: '#7700cc',
  lore: 'Unstable gravity. Inverted architecture. The world is coming apart.',
  spawn: { x: 200, y: GY },

  chaosDebris: [
    { x: 800,  y: 200, w: 120, h: 60, angle: 0.3  },
    { x: 1600, y: 150, w: 80,  h: 40, angle: -0.5 },
    { x: 2400, y: 250, w: 100, h: 50, angle: 0.8  },
    { x: 3200, y: 180, w: 140, h: 70, angle: -0.2 },
    { x: 4000, y: 220, w: 90,  h: 45, angle: 0.6  },
    { x: 4800, y: 160, w: 110, h: 55, angle: -0.7 },
    { x: 5600, y: 200, w: 95,  h: 48, angle: 0.4  },
    { x: 6400, y: 240, w: 130, h: 65, angle: -0.3 },
    { x: 7200, y: 170, w: 85,  h: 42, angle: 0.9  },
  ],

  portals: [
    { x: 0, y: GY - 220, w: 60, h: 220,
      to: 'cathedral', tx: 3720, ty: GY,
      label: 'The Cathedral', color: '#c8a96e', dir: 'left', interact: true },
  ],

  bossRoomSpawn: { x: 6380, y: GY },

  plats: [
    wall(-40, 0, ZBOT),
    wall(8000, 0, ZBOT),
    // Fractured ground — wide gaps where reality collapsed
    ...groundSlabs(8000, [[400,700],[1100,1400],[2000,2400],[3000,3500],[4200,4700],[5400,5900],[6500,7000]]),
    sol(0, UGY, 8000, UGH),
    wall(0, GY + GH, UGY - GY - GH),
    wall(8000 - 40, GY + GH, UGY - GY - GH),

    // ══════════════════════════════════════════════════════
    // FRACTURED GROUND SHARDS — replace simple gaps with angled edges
    // Each ground island has ramp edges instead of flat cliffs
    // ══════════════════════════════════════════════════════

    // Island 0–400: ramp up ↗ at the start (ground tips upward)
    shard(120, GY, 280, -55),            // left island tilted ↗

    // Island 700–1100: tilted ↘ (the other way)
    shard(700, GY - 50, 400, 50),        // tilted shard ↘

    // Island 1400–2000: sharp rise then plateau
    shard(1400, GY - 20, 180, -80),      // spike up ↗
    shard(1580, GY - 100, 220, 80),      // then spike back down ↘

    // Island 2400–3000: two opposing shards creating a V-shape indent
    shard(2400, GY - 60, 200, -60),      // left side of V ↗
    shard(2800, GY - 60, 200, 60),       // right side of V ↘

    // Island 3500–4200: dramatic long slope
    shard(3500, GY - 100, 500, 100),     // massive long tilt ↘

    // Island 4700–5400: chaotic double-shard
    shard(4700, GY - 30, 240, -90),      // spike up ↗
    shard(5060, GY - 120, 200, 120),     // slam back down ↘

    // Island 5900–6500: grinding angled approach to boss
    shard(5900, GY - 80, 380, 80),       // gentle tilt ↘

    // ══════════════════════════════════════════════════════
    // CEILING-HUNG PLATFORMS — gravity inverted sections
    // ══════════════════════════════════════════════════════
    ceilPlat(500,  55, 200), ceilPlat(800,  80, 180),
    ceilPlat(1150, 50, 220), ceilPlat(1500, 90, 160),
    ceilPlat(1900, 62, 190), ceilPlat(2300, 72, 170),
    ceilPlat(2700, 48, 210), ceilPlat(3100, 85, 155),
    ceilPlat(3600, 68, 180), ceilPlat(4100, 58, 200),
    ceilPlat(4600, 78, 175), ceilPlat(5100, 52, 195),
    ceilPlat(5600, 72, 165), ceilPlat(6100, 62, 185),

    // ══════════════════════════════════════════════════════
    // MID-SPACE TRAVERSAL — floating reality shards at mid-height
    // Tilted at extreme angles, not evenly spaced
    // ══════════════════════════════════════════════════════

    // Cluster 1 — near bottom, wild zigzag
    shard(300,  GY - 140, 130, -80),     // ↗ steep
    shard(480,  GY - 220, 100, 70),      // ↘ back
    shard(640,  GY - 200, 120, -60),     // ↗ again
    shard(820,  GY - 280, 110, 80),      // ↘

    // Cluster 2 — mid-height chaos
    shard(1000, GY - 320, 140, -100),    // ↗ big
    plat(1200,  GY - 420, 130),          // flat island at top
    shard(1380, GY - 420, 120, 90),      // ↘

    // Cluster 3 — upper traversal with ceiling platforms below inverted ones
    shard(1650, GY - 370, 160, -80),
    shard(1860, GY - 450, 120, 70),
    shard(2050, GY - 430, 140, -90),
    plat(2240,  GY - 520, 160),          // near ceiling level

    // Cluster 4 — cross the big gap 2000–2400 at height
    shard(2500, GY - 480, 130, 100),
    shard(2700, GY - 380, 150, -80),
    shard(2900, GY - 460, 120, 70),

    // Cluster 5 — descend back toward boss area
    shard(3200, GY - 400, 180, 120),
    shard(3450, GY - 280, 150, -80),
    shard(3700, GY - 360, 160, 90),
    plat(3940,  GY - 270, 160),

    // Cluster 6 — final approach
    shard(4300, GY - 300, 140, -100),
    shard(4520, GY - 400, 130, 80),
    shard(4800, GY - 320, 160, -90),
    plat(5100,  GY - 410, 170),

    // ══════════════════════════════════════════════════════
    // ABSOLUTE CHAOS SECTION (x 5000–6500): extreme angle shards, barely any flat
    // ══════════════════════════════════════════════════════
    shard(5300, GY - 340, 110, 120),     // ↘ steep
    shard(5600, GY - 220, 120, -140),    // ↗ steep opposite
    shard(5900, GY - 360, 100, 110),     // ↘
    shard(6200, GY - 250, 120, -100),    // ↗

    // ══════════════════════════════════════════════════════
    // Underground
    // ══════════════════════════════════════════════════════
    shard(100,  UGY - 140, 160, -40), shard(400,  UGY - 180, 150, 50),
    shard(700,  UGY - 140, 160, -40), shard(1000, UGY - 170, 140, 50),
    shard(1300, UGY - 140, 160, -40), shard(1600, UGY - 180, 150, 40),
    shard(2000, UGY - 140, 160, -50), shard(2400, UGY - 160, 150, 50),
    shard(2800, UGY - 140, 160, -40), shard(3200, UGY - 180, 150, 40),
    shard(3700, UGY - 140, 160, -50), shard(4200, UGY - 160, 150, 50),

    // ══════════════════════════════════════════════════════
    // BOSS ANTEROOM
    // ══════════════════════════════════════════════════════
    sol(6500, GY, 500, GH),             // flat ground approach to boss
    sol(6600, 0, 40, 500),
    Object.assign(sol(6600, 500, 40, 250), { _anteroomGate: true, solid: true }),
    sol(6600, 750, 40, ZBOT - 750),
    sol(6960, 0, 40, 500),
    Object.assign(sol(6960, 500, 40, 250), { _bossGate: true, solid: true }),
    sol(6960, 750, 40, ZBOT - 750),
    // Boss room — wild angled terrain
    shard(7000, GY, 180, -120),         // spike up ↗
    plat(7180, GY - 120, 160),
    shard(7380, GY - 120, 160, 120),    // spike back down ↘
    plat(7600, GY, 200),
    shard(7800, GY, 160, -100),
  ],
};
