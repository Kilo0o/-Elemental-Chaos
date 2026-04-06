// zones/cathedral.js — Hub Central (5000 wide, no buildings)
import { GY, GH, UGY, UGH, ZBOT, sol, plat, wall, groundSlabs, ch } from '../constants.js';

export default {
  id: 'cathedral',
  name: 'The Cathedral',
  icon: '🕍',
  mapPos: { col: 1, row: 1 },
  w: 5000,
  h: ZBOT,
  sky: ['#2c2c38', '#3a3a4a', '#44445a'],
  acc: '#c8a96e',
  gc: '#1a1a20',
  pc: '#242430',
  bc: '#8a7844',
  lore: 'Sacred hub. The sealed door awaits four elemental heads.',
  spawn: { x: 600, y: GY },

  pillar: { x: 3800, y: GY - 200, w: 30, h: 200 },

  portals: [
    // Left ground → Water zone
    { x: 0, y: GY - 220, w: 60, h: 220,
      to: 'water', tx: 200, ty: GY,
      label: "Zone de l'Eau", color: '#1166ee', dir: 'left', interact: true },
    // Right ground → Plants/Forest zone
    { x: 4940, y: GY - 220, w: 60, h: 220,
      to: 'plants', tx: 200, ty: GY,
      label: 'Zone Nature', color: '#33cc55', dir: 'right', interact: true },
    // Up → Air zone (keep as is)
    { x: 500, y: 50, w: 80, h: 80,
      to: 'air', tx: 200, ty: GY,
      label: "Zone de l'Air", color: '#44aadd', dir: 'up', interact: true },
    // Underground left → Fire zone (new)
    { x: 400, y: UGY - 80, w: 80, h: 80,
      to: 'fire', tx: 200, ty: GY,
      label: 'Zone du Feu', color: '#ff6600', dir: 'down', interact: true },
    // Underground → Ruins (keep)
    { x: 1800, y: UGY - 80, w: 80, h: 80,
      to: 'ruins', tx: 4790, ty: GY,
      label: 'Les Ruines', color: '#aa8855', dir: 'down', interact: true },
    // Hut portal — small wooden door on the right ground level
    { x: 1260, y: GY - 120, w: 50, h: 120,
      to: 'hut', tx: 200, ty: GY,
      label: "La Cabane du Libraire", color: '#c8a040', dir: 'right', interact: true },
  ],

  bigDoor: { x: 2300, y: 150, w: 260, h: 550, to: 'chaos', tx: 200, ty: GY },

  plats: [
    wall(-40, 0, ZBOT),
    wall(5000, 0, ZBOT),
    ...groundSlabs(5000, [[2000, 2200]]),
    sol(0, UGY, 5000, UGH),
    wall(0, GY + GH, UGY - GY - GH),
    wall(5000 - 40, GY + GH, UGY - GY - GH),

    // Platforms to Air portal (left side going up)
    plat(480, GY - 120, 100, 18),
    plat(520, GY - 240, 90, 18),
    plat(560, GY - 360, 100, 18),
    plat(600, GY - 480, 90, 18),
    plat(640, GY - 600, 100, 18),
    plat(500, GY - 720, 80, 18),
    plat(500, 140, 100, 18),

    // Platforms down the hole
    plat(2040, GY - 80, 80, 18),
    plat(2120, GY - 180, 80, 18),
    plat(2080, GY - 280, 80, 18),
    plat(2140, GY - 380, 80, 18),
    plat(2100, GY - 480, 80, 18),
    plat(2080, UGY - 100, 120, 18),

    // Underground fire portal ledge (leftmost underground)
    plat(380, UGY - 140, 160, 18),

    // Ruins portal platform
    plat(1780, UGY - 140, 160, 18),

    // Platforms for NPCs
    plat(380, GY - 180, 120, 18),
    plat(760, GY - 180, 120, 18),

    // Climbing platforms
    ...ch(800, 520, 8, 300, 180),
    ...ch(1200, UGY - 130, 10, 280, 180),
  ],
};