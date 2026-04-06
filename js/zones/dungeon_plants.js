// zones/dungeon_plants.js — Sanctuaire de la Lune
import { sol, plat, wall } from '../constants.js';
const Z = 3200, H = 900, FLOOR = 750;

export default {
  id:'dungeon_plants', name:'Lunar Sanctuary', icon:'🌙',
  mapPos:{col:0,row:3}, w:Z, h:H,
  sky:['#010501','#040e06','#071208'],
  acc:'#ddeeff', gc:'#060d08', pc:'#0e1e12', bc:'#1a4422',
  lore:'The roots remember. She came here searching for the moon.',
  spawn:{x:120, y:FLOOR},
  switches:[
    { id:'ps1', x:340,  y:FLOOR-130, w:28, h:44, activated:false, label:'Offrande I',
      message:'[ A flower opens in the dark. ]' },
    { id:'ps2', x:760,  y:FLOOR-300, w:28, h:44, activated:false, label:'Offrande II',
      message:'[ Moonlight filters through. A door opens. ]' },
    { id:'ps3', x:1380, y:FLOOR-54,  w:28, h:44, activated:false, label:'Autel I',
      message:'[ First moon altar activated. ]' },
    { id:'ps4', x:1700, y:FLOOR-220, w:28, h:44, activated:false, label:'Autel II',
      message:'[ Second altar activated. ]' },
    { id:'ps5', x:2020, y:FLOOR-400, w:28, h:44, activated:false, label:'Autel III',
      message:'[ Third altar. The sanctuary opens. ... She is here. She is waiting. ]' },
  ],
  gates:[
    { id:'pg1', x:1100, y:30, w:30, h:FLOOR-30, open:false,
      requireSwitches:['ps1','ps2'],
      openMessage:'[ Moonlight through the roots. A door opens. ]' },
    { id:'pg2', x:2280, y:30, w:30, h:FLOOR-30, open:false,
      requiredOrder:['ps3','ps4','ps5'],
      hintMessage:'Activate left to right, as the moon crosses the sky.',
      openMessage:'[ Three altars lit. The sanctuary opens. ... She is waiting. ]' },
  ],
  portals:[
    { x:0, y:FLOOR-220, w:50, h:220, to:'plants', tx:3540, ty:700,
      label:'Plants Zone', color:'#33cc55', dir:'left', interact:true },
  ],
  bossRoomSpawn:{x:2500, y:FLOOR},
  plats:[
    wall(-40,0,H), wall(Z,0,H),
    sol(0,0,Z,30), sol(0,FLOOR,Z,80),
    // Room 1
    sol(280,FLOOR-130,140,130),
    plat(480,FLOOR-100,140), plat(570,FLOOR-200,140),
    sol(700,FLOOR-300,160,300),
    plat(220,FLOOR-380,200), plat(760,FLOOR-380,200),
    // Gate 1
    Object.assign(sol(1100,30,30,FLOOR-30), {_gateId:'pg1', solid:true}),
    // Room 2
    plat(1340,FLOOR-54,160),
    plat(1530,FLOOR-120,140), plat(1620,FLOOR-220,160),
    plat(1820,FLOOR-310,130), plat(1910,FLOOR-400,160),
    plat(2050,FLOOR-310,130), plat(2130,FLOOR-210,140), plat(2210,FLOOR-110,120),
    // Gate 2 — also the boss gate
    Object.assign(sol(2280,30,30,FLOOR-30), {_gateId:'pg2', solid:true}),
    // Boss room — open moonlit sanctuary
    plat(2360,FLOOR-100,200), plat(2760,FLOOR-100,200),
    plat(2560,FLOOR-230,340),   // wide central moon altar platform
  ],
};
