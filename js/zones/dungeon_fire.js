// zones/dungeon_fire.js — Tombeau du Serpent
import { sol, plat, wall } from '../constants.js';
const Z = 3200, H = 900, FLOOR = 750;

export default {
  id:'dungeon_fire', name:'Tomb of the Serpent', icon:'🐍',
  mapPos:{col:3,row:1}, w:Z, h:H,
  sky:['#080100','#180300','#280500'],
  acc:'#ff4400', gc:'#1a0400', pc:'#2a0800', bc:'#881100',
  lore:'The scales of the Ancient Serpent line these scorched walls.',
  spawn:{x:120, y:FLOOR},
  switches:[
    { id:'fs1', x:320, y:FLOOR-130, w:28, h:44, activated:false, label:'Levier I',
      message:'[ The heat intensifies. Something shifts deep in the stone. ]' },
    { id:'fs2', x:780, y:FLOOR-130, w:28, h:44, activated:false, label:'Levier II',
      message:'[ A grinding sound. The mechanism is responding. ]' },
    { id:'fs3', x:1380, y:FLOOR-54, w:28, h:44, activated:false, label:'Sceau I',
      message:'[ First seal broken. ]' },
    { id:'fs4', x:1700, y:FLOOR-230, w:28, h:44, activated:false, label:'Sceau II',
      message:'[ Second seal broken. ]' },
    { id:'fs5', x:2000, y:FLOOR-420, w:28, h:44, activated:false, label:'Sceau III',
      message:'[ Third seal broken. The Serpent chamber opens. ]' },
  ],
  gates:[
    { id:'fg1', x:1100, y:30, w:30, h:FLOOR-30, open:false,
      requireSwitches:['fs1','fs2'],
      openMessage:'[ The heat pulls back. A corridor opens. ]' },
    { id:'fg2', x:2280, y:30, w:30, h:FLOOR-30, open:false,
      requiredOrder:['fs3','fs4','fs5'],
      hintMessage:'Low, middle, then top. In that order.',
      openMessage:'[ Three seals broken. The chamber of the Serpent opens. ]' },
  ],
  portals:[
    { x:0, y:FLOOR-220, w:50, h:220, to:'fire', tx:3540, ty:700,
      label:'Fire Zone', color:'#ff6600', dir:'left', interact:true },
  ],
  bossRoomSpawn:{x:2500, y:FLOOR},
  plats:[
    wall(-40,0,H), wall(Z,0,H),
    sol(0,0,Z,30), sol(0,FLOOR,Z,80),
    // Room 1
    sol(260,FLOOR-130,130,130), sol(720,FLOOR-130,130,130),
    plat(470,FLOOR-80,160),
    plat(200,FLOOR-260,180), plat(800,FLOOR-260,180),
    // Gate 1
    Object.assign(sol(1100,30,30,FLOOR-30), {_gateId:'fg1', solid:true}),
    // Room 2
    plat(1340,FLOOR-54,160), plat(1560,FLOOR-130,140), plat(1640,FLOOR-230,140),
    plat(1780,FLOOR-310,130), plat(1850,FLOOR-420,160),
    plat(2000,FLOOR-320,130), plat(2080,FLOOR-220,140), plat(2160,FLOOR-120,130),
    // Gate 2 — this is ALSO the boss gate, re-sealed when boss triggers
    Object.assign(sol(2280,30,30,FLOOR-30), {_gateId:'fg2', solid:true}),
    // Boss room — open volcanic arena to zone right wall
    plat(2360,FLOOR-110,220), plat(2730,FLOOR-110,220), plat(2540,FLOOR-250,220),
  ],
};
