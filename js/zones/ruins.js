// zones/ruins.js — The Ruins: a city collapsing into a sinkhole from the right
// Structural concept: left side = standing ruins at height, right side = sunken/collapsed
// Everything is tilted. Long diagonal ramps = fallen staircases. No flat ground.

import { GY, GH, UGY, UGH, ZBOT, sol, plat, wall, ramp } from '../constants.js';

// Collapsed staircase — long diagonal ramp mimicking stairs
const stair  = (x, lY, w, rise) => ramp(x, lY, w, rise, 20);
// Broken floor slab — slightly angled wide platform
const fslab  = (x, lY, w, rise) => ramp(x, lY, w, rise, 16);

export default {
  id: 'ruins',
  name: 'The Ruins',
  icon: '🏚️',
  mapPos: { col: 2, row: 2 },
  w: 5000,
  h: ZBOT,
  sky: ['#020100', '#080500', '#100a00'],
  acc: '#aa8855',
  gc: '#1a1005',
  pc: '#2a1a08',
  bc: '#664422',
  lore: 'Forgotten ruins. Something was left here. Something important.',
  spawn: { x: 260, y: GY - 260 }, // spawn elevated — city left side is still standing

  fallenColumnsX: [300, 700, 1200, 1800, 2500, 3200, 3900, 4600],
  dustSourcesX:   [450, 1000, 1600, 2300, 3100, 3900, 4700],
  moonbeamX:      [600, 1400, 2400, 3400, 4600],

  portals: [
    { x: 4760, y: GY - 220, w: 60, h: 220,
      to: 'cathedral', tx: 2540, ty: UGY - 40,
      label: 'The Cathedral', color: '#c8a96e', dir: 'right', interact: true },
  ],

  plats: [
    wall(-40, 0, ZBOT),
    wall(5000, 0, ZBOT),
    sol(0, UGY, 5000, UGH),
    wall(0, GY + GH, UGY - GY - GH),
    wall(5000 - 40, GY + GH, UGY - GY - GH),

    // ══════════════════════════════════════════════════════
    // LEFT DISTRICT — elevated, still partially standing (x 0–1200)
    // Ground here is ~GY-260, sinking rightward
    // ══════════════════════════════════════════════════════

    // Solid elevated base — left side of the city
    sol(0, GY - 260, 300, GH + 260),    // thick standing building base

    // Grand staircase descending from the left city down into rubble
    stair(300, GY - 260, 280, 140),     // wide fallen staircase ↘ (lY=GY-260, rY=GY-120)
    stair(580, GY - 120, 200, 80),      // second staircase tier ↘ (lY=GY-120, rY=GY-40)
    sol(780, GY - 40, 180, GH + 40),    // landing slab

    // Upper building floor — left side
    fslab(80,  GY - 400, 200, -30),     // tilted upper floor ↗ (leaning slightly)
    plat(280, GY - 430, 180),
    sol(460, GY - 460, 30, 460),        // broken interior wall still standing

    // Tall broken column leaning over the entry
    sol(120, GY - 580, 18, 320),        // tall column shard

    // ══════════════════════════════════════════════════════
    // SECOND DISTRICT — mid collapse (x 780–2000)
    // Ground drops further: GY-40 → ground level
    // ══════════════════════════════════════════════════════

    stair(960, GY - 40, 240, 40),       // rubble ramp back to ground ↘
    sol(1200, GY, 200, GH),             // actual ground level — brief reprieve

    // Collapsed building pancaked at angle
    stair(1400, GY, 320, -200),         // massive diagonal collapsed floor ↗ (big rise)
    plat(1720, GY - 200, 160),          // top of collapsed building
    stair(1880, GY - 200, 200, 100),    // other side slides down ↘

    // Floating arch keystone (top of a buried arch)
    plat(1040, GY - 280, 140),          // arch top still standing above rubble
    sol(1060, GY - 280, 14, 280),       // arch left column
    sol(1166, GY - 280, 14, 280),       // arch right column

    // Fallen pillar lying diagonally (forms a ramp)
    stair(1100, GY - 120, 260, 60),     // fallen pillar ↘

    // ══════════════════════════════════════════════════════
    // CENTRAL SINKHOLE (x 2000–2800): lowest point, near ground level
    // The city has fallen INTO the earth here
    // ══════════════════════════════════════════════════════

    // The sinkhole floor — slightly below ground level
    sol(2080, GY + 20, 400, GH),        // sunken ground
    // Sinkhole walls: diagonal rubble cascading in
    stair(1900, GY - 100, 180, 120),    // left wall of sinkhole tumbling in ↘
    stair(2480, GY + 20, 200, -80),     // right wall of sinkhole ↗

    // Buried arch just barely above sinkhole floor
    plat(2200, GY - 60, 160),
    sol(2210, GY - 60, 12, 80),
    sol(2338, GY - 60, 12, 80),

    // ══════════════════════════════════════════════════════
    // THIRD DISTRICT — rising back up on the right (x 2800–3800)
    // The right side of the city is actually being pushed UP by the sinkhole
    // ══════════════════════════════════════════════════════

    stair(2680, GY - 60, 280, -160),    // ground pushes upward ↗
    sol(2960, GY - 220, 200, GH + 220), // elevated ground slab
    stair(3160, GY - 220, 240, -140),   // continue rising ↗
    sol(3400, GY - 360, 200, GH + 360), // even higher ground

    // Toppled tower — still partially standing but leaning
    sol(3560, GY - 500, 24, 140),       // tower section #1 (vertical)
    stair(3480, GY - 360, 240, -100),   // fallen tower floor ↗
    sol(3720, GY - 440, 20, 80),        // second tower fragment

    // Exposed basement archway (player can drop down into it)
    plat(3100, GY - 120, 180),
    sol(3100, GY - 120, 12, 120),
    sol(3268, GY - 120, 12, 120),

    // ══════════════════════════════════════════════════════
    // RIGHT DISTRICT — highest point, precarious (x 3800–5000)
    // ══════════════════════════════════════════════════════

    stair(3600, GY - 360, 220, 80),     // back downward ↘ (city crest)
    sol(3820, GY - 280, 200, GH + 280), // foundation slab

    // Long sweeping collapsed floor
    stair(4020, GY - 280, 360, 220),    // long slope back toward ground ↘
    sol(4380, GY - 60, 160, GH + 60),
    stair(4540, GY - 60, 260, 60),      // gentle final slope ↘
    sol(4800, GY, 200, GH),             // approach to portal

    // High exposed remnant
    plat(3900, GY - 490, 200),
    sol(3920, GY - 490, 14, 130),       // fragment column
    sol(4086, GY - 490, 14, 130),

    // ══════════════════════════════════════════════════════
    // Underground section
    // Gap to underground: x=600–800 (between left district ground sol(0,GY-260,300) 
    // and stair ramp — player can drop off the stair edge into underground)
    // ══════════════════════════════════════════════════════
    plat(200,  UGY - 130, 210),
    plat(700,  UGY - 180, 180),
    plat(1400, UGY - 130, 200),
    plat(2100, UGY - 160, 170),
    plat(3000, UGY - 140, 190),
    plat(3900, UGY - 120, 200),
  ],
};
