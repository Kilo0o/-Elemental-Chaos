import cathedral      from './cathedral.js';
import plants         from './plants.js';
import air            from './air.js';
import water          from './water.js';
import fire           from './fire.js';
import ruins          from './ruins.js';
import chaos          from './chaos.js';
import corrupt        from './corrupt.js';
import hut            from './hut.js';
import dungeon_fire   from './dungeon_fire.js';
import dungeon_water  from './dungeon_water.js';
import dungeon_air    from './dungeon_air.js';
import dungeon_plants from './dungeon_plants.js';

// Add hideOnMinimap to secret zones
// Minimap shows ONLY: cathedral + 4 elemental zones
export const ZONES = {
  cathedral: { ...cathedral, hideOnMinimap: false },
  plants:    { ...plants,    hideOnMinimap: false },
  air:       { ...air,       hideOnMinimap: false },
  water:     { ...water,     hideOnMinimap: false },
  fire:      { ...fire,      hideOnMinimap: false },
  ruins:     { ...ruins,     hideOnMinimap: true  },
  chaos:     { ...chaos,     hideOnMinimap: true  },
  hut:       { ...hut,       hideOnMinimap: true  },
  corrupt:   { ...corrupt,   hideOnMinimap: true  },
  dungeon_fire:   { ...dungeon_fire,   hideOnMinimap: true },
  dungeon_water:  { ...dungeon_water,  hideOnMinimap: true },
  dungeon_air:    { ...dungeon_air,    hideOnMinimap: true },
  dungeon_plants: { ...dungeon_plants, hideOnMinimap: true },
};

export const ZONE_COLORS = {
  cathedral:'#c8a96e', plants:'#33cc55', air:'#44aadd',
  water:'#1166ee',     fire:'#ff6600',   ruins:'#aa8855',
  chaos:'#aa44ff',     corrupt:'#ff2244', hut:'#c8a040',
  dungeon_fire:'#ff4400',  dungeon_water:'#1166ee',
  dungeon_air:'#44aadd',   dungeon_plants:'#ddeeff',
};