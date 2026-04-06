// zones/hut.js — The Bookseller's Hut (small wooden cabin off the cathedral)
import { GY, GH, UGY, UGH, ZBOT, sol, plat, wall } from '../constants.js';

// Hut is a small zone: 1200px wide, cozy wooden interior feel
export default {
  id: 'hut',
  name: "The Bookseller's Hut",
  icon: '📚',
  mapPos: { col: 3, row: 1 },
  w: 1200,
  h: ZBOT,
  sky: ['#040201', '#0c0804', '#180e06'],
  acc: '#c8a040',
  gc: '#1a0e04',
  pc: '#2a1808',
  bc: '#7a5020',
  lore: "A weathered hut at the edge of the cathedral grounds. Thousands of books. One old man.",
  spawn: { x: 200, y: GY },

  // Visual flavour — hut walls and roof drawn by the background renderer
  isHut: true,

  portals: [
    // Exit → Cathedral
    {
      x: 0, y: GY - 220, w: 60, h: 220,
      to: 'cathedral', tx: 1300, ty: GY,
      label: 'The Cathedral', color: '#c8a96e', dir: 'left', interact: true,
    },
  ],

  plats: [
    // Outer walls
    wall(-40, 0, ZBOT),
    wall(1200, 0, ZBOT),

    // Floor
    sol(0, GY, 1200, 40),

    // Ceiling / roof
    sol(0, 80, 1200, 20),

    // Wooden shelves (decorative platforms lining the walls)
    plat(80,  GY - 120, 180, 14),
    plat(80,  GY - 240, 180, 14),
    plat(80,  GY - 360, 180, 14),
    plat(80,  GY - 480, 180, 14),

    plat(940, GY - 120, 180, 14),
    plat(940, GY - 240, 180, 14),
    plat(940, GY - 360, 180, 14),
    plat(940, GY - 480, 180, 14),

    // Central reading table (wide platform)
    sol(460, GY - 80, 280, 18),

    // Small step up to table
    plat(400, GY - 40, 80, 14),
    plat(720, GY - 40, 80, 14),
  ],
};
