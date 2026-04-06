// zones/dungeon_air.js — Nid du Dragon
import { sol, plat, wall } from '../constants.js';
const Z = 3200, H = 900, FLOOR = 780;

export default {
  id:'dungeon_air', name:'Dragon Nest', icon:'🐉',
  mapPos:{col:0,row:2}, w:Z, h:H,
  sky:['#010508','#020e1a','#041828'],
  acc:'#44aadd', gc:'#041028', pc:'#071a40', bc:'#1a5588',
  lore:'The wind no longer blows here. The Dragon consumed it.',
  spawn:{x:120, y:FLOOR},
  switches:[
    { id:'as1', x:380,  y:FLOOR-160, w:28, h:44, activated:false, label:'Courant I',
      message:'[ The wind stirs. Something is responding. ]' },
    { id:'as2', x:760,  y:FLOOR-320, w:28, h:44, activated:false, label:'Courant II',
      message:'[ A gust clears the passage. ]' },
    { id:'as3', x:1380, y:FLOOR-54,  w:28, h:44, activated:false, label:'Cristal I',
      message:'[ First crystal broken. ]' },
    { id:'as4', x:1700, y:FLOOR-260, w:28, h:44, activated:false, label:'Cristal II',
      message:'[ Second crystal broken. ]' },
    { id:'as5', x:2020, y:FLOOR-480, w:28, h:44, activated:false, label:'Cristal III',
      message:'[ Third crystal broken. The Nest opens. ]' },
  ],
  gates:[
    { id:'ag1', x:1050, y:30, w:30, h:FLOOR-30, open:false,
      requireSwitches:['as1','as2'],
      openMessage:'[ Two currents aligned. The wind opens the passage. ]' },
    { id:'ag2', x:2280, y:30, w:30, h:FLOOR-30, open:false,
      requiredOrder:['as3','as4','as5'],
      hintMessage:'Low, middle, then top. Follow the wind upward.',
      openMessage:'[ Three crystals broken. The Dragon Nest opens. ]' },
  ],
  portals:[
    { x:0, y:FLOOR-220, w:50, h:220, to:'air', tx:3850, ty:700,
      label:'Air Zone', color:'#44aadd', dir:'left', interact:true },
  ],
  bossRoomSpawn:{x:2500, y:FLOOR},
  plats:[
    wall(-40,0,H), wall(Z,0,H),
    sol(0,0,Z,30), sol(0,FLOOR,Z,80),
    // Room 1
    plat(200,FLOOR-80,180), plat(300,FLOOR-160,160),
    plat(480,FLOOR-240,160), plat(580,FLOOR-320,160),
    plat(760,FLOOR-240,160), plat(840,FLOOR-160,160), plat(920,FLOOR-80,150),
    // Gate 1
    Object.assign(sol(1050,30,30,FLOOR-30), {_gateId:'ag1', solid:true}),
    // Room 2
    plat(1340,FLOOR-54,160),
    plat(1520,FLOOR-140,140), plat(1610,FLOOR-260,160),
    plat(1800,FLOOR-360,140), plat(1900,FLOOR-480,160),
    plat(2040,FLOOR-380,130), plat(2120,FLOOR-260,140), plat(2200,FLOOR-140,130),
    // Gate 2 — also the boss gate
    Object.assign(sol(2280,30,30,FLOOR-30), {_gateId:'ag2', solid:true}),
    // Boss room — open tiered nest arena
    plat(2360,FLOOR-110,210), plat(2760,FLOOR-110,210),
    plat(2560,FLOOR-250,200), plat(2640,FLOOR-390,160),
  ],
};
