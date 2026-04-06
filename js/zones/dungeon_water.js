// zones/dungeon_water.js — Sanctuaire du Golem
import { sol, plat, wall } from '../constants.js';
const Z = 3200, H = 900, FLOOR = 750;

export default {
  id:'dungeon_water', name:'Golem Sanctuary', icon:'🗿',
  mapPos:{col:3,row:0}, w:Z, h:H,
  sky:['#000408','#010c1e','#021830'],
  acc:'#1166ee', gc:'#020c20', pc:'#041830', bc:'#0a3a88',
  lore:'Stagnant water conceals a stone guardian older than the gods.',
  spawn:{x:120, y:FLOOR},
  switches:[
    { id:'ws1', x:400,  y:FLOOR-54,  w:28, h:44, activated:false, label:'Conduit I',
      message:'[ The water diverts. ]' },
    { id:'ws2', x:780,  y:FLOOR-300, w:28, h:44, activated:false, label:'Conduit II',
      message:'[ The level rises. A passage clears. ]' },
    { id:'ws3', x:1380, y:FLOOR-54,  w:28, h:44, activated:false, label:'Rune I',
      message:'[ First rune activated. ]' },
    { id:'ws4', x:1700, y:FLOOR-220, w:28, h:44, activated:false, label:'Rune II',
      message:'[ Second rune activated. ]' },
    { id:'ws5', x:2020, y:FLOOR-420, w:28, h:44, activated:false, label:'Rune III',
      message:'[ Third rune activated. The Golem chamber opens. ]' },
  ],
  gates:[
    { id:'wg1', x:1100, y:30, w:30, h:FLOOR-30, open:false,
      requiredOrder:['ws1','ws2'],
      hintMessage:'Divert the water before raising the level.',
      openMessage:'[ The water flows. A passage emerges. ]' },
    { id:'wg2', x:2280, y:30, w:30, h:FLOOR-30, open:false,
      requireSwitches:['ws3','ws4','ws5'],
      openMessage:'[ Three runes lit. The Golem chamber opens. ]' },
  ],
  portals:[
    { x:0, y:FLOOR-220, w:50, h:220, to:'water', tx:3250, ty:700,
      label:'Water Zone', color:'#1166ee', dir:'left', interact:true },
  ],
  bossRoomSpawn:{x:2500, y:FLOOR},
  plats:[
    wall(-40,0,H), wall(Z,0,H),
    sol(0,0,Z,30), sol(0,FLOOR,Z,80),
    // Room 1
    plat(350,FLOOR-54,160),
    plat(560,FLOOR-100,140), plat(640,FLOOR-200,140),
    sol(720,FLOOR-300,160,300),
    plat(300,FLOOR-380,200), plat(780,FLOOR-380,200),
    // Gate 1
    Object.assign(sol(1100,30,30,FLOOR-30), {_gateId:'wg1', solid:true}),
    // Room 2
    plat(1340,FLOOR-54,160),
    plat(1560,FLOOR-120,140), plat(1650,FLOOR-220,160),
    plat(1850,FLOOR-310,130), plat(1940,FLOOR-420,160),
    plat(2070,FLOOR-320,130), plat(2150,FLOOR-210,140), plat(2230,FLOOR-110,120),
    // Gate 2 — also the boss gate
    Object.assign(sol(2280,30,30,FLOOR-30), {_gateId:'wg2', solid:true}),
    // Boss room — clean open golem hall, no box structures
    plat(2360,FLOOR-100,200), plat(2760,FLOOR-100,200),
    plat(2560,FLOOR-220,340),   // wide central dais — no pillars, just a broad flat platform
  ],
};
