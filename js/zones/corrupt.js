// zones/corrupt.js — Corrupt Realm: tight void arena, tilted/infected ground
import { GY, GH, sol, plat, wall, ramp } from '../constants.js';

export default {
  id: 'corrupt',
  name: 'Corrupt Realm',
  icon: '💀',
  mapPos: { col: 2, row: 3 },
  w: 1400,
  h: 900,
  sky: ['#030005', '#080010', '#0e0020'],
  acc: '#ff2244',
  gc: '#100010',
  pc: '#200020',
  bc: '#880022',
  lore: 'Absolute corruption. Beyond any remedy. Beyond any god.',
  spawn: { x: 160, y: GY },

  bossRoomSpawn: { x: 160, y: GY },

  plats: [
    wall(-40, 0, 900),
    wall(1400, 0, 900),

    // Tilted infected ground — one continuous diagonal ramp broken into sections
    // instead of ugly stair-steps, actual ramps that slide downward left→right
    ramp(0,   GY - 28, 350, 40),       // left ground tilts downward ↘
    ramp(350, GY + 12, 350, 30),       // continues sinking ↘
    ramp(700, GY + 42, 350, 28),       // further ↘
    ramp(1050,GY + 70, 350, 20),       // right end lowest point ↘
    // Solid back-fills so the player doesn't fall through the ramp bottom
    sol(0,   GY + 16, 350, 40),
    sol(350, GY + 46, 350, 40),
    sol(700, GY + 76, 350, 40),
    sol(1050,GY + 96, 350, 40),

    // Mid-height platforms — asymmetric void-infected slabs, also slightly tilted
    ramp(100,  GY - 115, 140, 12),     // gentle tilt ↘
    ramp(480,  GY - 158, 130, -10),    // gentle tilt ↗
    ramp(840,  GY - 115, 140, 10),     // gentle tilt ↘
    ramp(1120, GY - 160, 130, -12),    // gentle tilt ↗

    // High platforms — for big air phase juggling
    ramp(300,  GY - 282, 120, 16),     // ↘
    ramp(860,  GY - 292, 120, -16),    // ↗
    // A central high slab the boss can stand on
    ramp(560,  GY - 350, 200, 8),      // barely tilted center high platform
  ],
};
