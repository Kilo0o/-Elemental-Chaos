// physics.js - movement, collision, camera, regen, zone transitions

import { VW, VH }        from './canvas.js';
import { P, CAM, State } from './state.js';
import { isLeft, isRight, isJump, isDash, isInteract, isHealHp, isHealMana, Prev } from './input.js';
import { tryDash }        from './combat.js';
import { ZONES }          from './zones/zones.js';
import { FLAGS }          from './gameflags.js';
import { updatePuzzles, resetPuzzles } from './puzzles.js';
import { resetBossWarnings } from './bosses.js';

export const GRAV   = 0.54;
export const SPD    = 5.2;
export const JMP_V  = -13.5;
export const DSH_V  = 14;
export const DSH_T  = 13;
export const DSH_CD = 36;

const HP_REGEN_RATE=6, HP_REGEN_AMT=3, HP_REGEN_COST=2;
const MANA_REGEN_RATE=6, MANA_REGEN_AMT=3, MANA_REGEN_COST=2;

export function getZone() { return ZONES[State.currentZoneId]; }

export function startTransition(to, tx, ty) {
  if (State.fadeDir!==0 || State.fade>0) return;
  State.fadeDir=1;
  State.fadeTarget={to,tx,ty};
}

function resolveAABB(pl) {
  const hw=P.w/2,hh=P.h/2;
  const pcx=P.x,pcy=P.y-hh;
  const plcx=pl.x+pl.w/2,plcy=pl.y+pl.h/2;
  const ox=(hw+pl.w/2)-Math.abs(pcx-plcx);
  const oy=(hh+pl.h/2)-Math.abs(pcy-plcy);
  if(ox<=0||oy<=0) return;
  if(ox<oy){if(pcx<plcx)P.x=pl.x-hw;else P.x=pl.x+pl.w+hw;P.vx=0;}
  else{if(pcy<plcy){P.y=pl.y;P.vy=0;P.onGround=true;}else{P.y=pl.y+pl.h+P.h;P.vy=0;}}
}

function resolveOneWay(pl) {
  const l=P.x-P.w/2+3, r=P.x+P.w/2-3;
  if (r<=pl.x || l>=pl.x+pl.w) return;
  // Allow jumping through from below: only land if player was above the platform last frame
  // Use a generous prevY tolerance scaled to velocity to prevent tunneling at high speed
  const tolerance = Math.max(4, Math.abs(P.vy) * 0.5 + 4);
  if (P.vy>=0 && P.prevY<=pl.y+tolerance && P.y>=pl.y-2) {
    P.y=pl.y; P.vy=0; P.onGround=true;
  }
}

// Slope/ramp - one-way surface whose Y changes linearly across its width
function resolveRamp(pl) {
  const l=P.x-P.w/2+3, r=P.x+P.w/2-3;
  if (r<=pl.x || l>=pl.x+pl.w) return;
  const t = Math.max(0, Math.min(1, (P.x - pl.x) / pl.w));
  const surfaceY = pl._leftY + t * pl._rise;
  // Use <= so the player lands exactly at the tolerance boundary (fixes off-by-one on tall platforms)
  const tolerance = P.dashing
    ? Math.max(28, Math.abs(pl._rise) * 0.6 + 10)
    : Math.max(6, Math.abs(P.vy) * 0.8 + 6);
  if (P.vy >= 0 && P.prevY <= surfaceY + tolerance && P.y >= surfaceY - 2) {
    P.y = surfaceY; P.vy = 0; P.onGround = true;
  }
}

function updateRegen(dt) {
  if(isHealHp()&&P.mana>=HP_REGEN_COST&&P.hp<P.maxHp){
    P.hpRegenTimer-=dt;
    if(P.hpRegenTimer<=0){P.hpRegenTimer=HP_REGEN_RATE;P.hp=Math.min(P.maxHp,P.hp+HP_REGEN_AMT);P.mana=Math.max(0,P.mana-HP_REGEN_COST);P.hpFlash=P.manaFlash=8;}
  } else P.hpRegenTimer=0;
  if(isHealMana()&&P.hp>MANA_REGEN_COST&&P.mana<P.maxMana){
    P.manaRegenTimer-=dt;
    if(P.manaRegenTimer<=0){P.manaRegenTimer=MANA_REGEN_RATE;P.mana=Math.min(P.maxMana,P.mana+MANA_REGEN_AMT);P.hp=Math.max(1,P.hp-MANA_REGEN_COST);P.hpFlash=P.manaFlash=8;}
  } else P.manaRegenTimer=0;
  if(P.hpFlash>0)P.hpFlash-=dt;
  if(P.manaFlash>0)P.manaFlash-=dt;
}

export function updateCamera() {
  const z=getZone();
  CAM.x+=(P.x-VW/2-CAM.x)*0.10;
  CAM.y+=((P.y-P.h/2)-VH/2-CAM.y)*0.10;
  CAM.x=Math.max(0,Math.min(z.w-VW,CAM.x));
  CAM.y=Math.max(0,Math.min(z.h-VH,CAM.y));
}

export function update(dt=1) {
  if(State.titleScreen||P.dead||State.showDeathScreen||State.showEnding) return;
  if(State.dialogue) return;
  if(State.inventoryOpen) return;

  // Fade
  if(State.fadeDir!==0){
    State.fade+=State.fadeDir*0.06*dt;
    if(State.fade>=1&&State.fadeDir===1){
      State.fade=1;State.fadeDir=-1;
      const ft=State.fadeTarget;
      State.currentZoneId=ft.to;
      P.x=ft.tx;P.y=ft.ty;P.vx=0;P.vy=0;P.onGround=false;
      resetPuzzles(ft.to);
      resetBossWarnings();
      // On zone re-entry: main-zone boss gates reseal; dungeon boss walls reset to open
      { const zNext = ZONES[ft.to];
        if (zNext) {
          for (const g of zNext.plats) {
            if (g._bossGate) g.solid = true;
          }
        } }
      State.boss=null;
      State.bossRoomLocked = false;
      State.dungeonBossLockX = null;
      const z=getZone();
      CAM.x=Math.max(0,Math.min(z.w-VW,P.x-VW/2));
      CAM.y=Math.max(0,Math.min(z.h-VH,(P.y-P.h/2)-VH/2));
    }
    if(State.fade<=0&&State.fadeDir===-1){State.fade=0;State.fadeDir=0;State.fadeTarget=null;}
    if(State.fade>=1) return;
  }

  updateRegen(dt);
  updatePuzzles(dt);

  const left=isLeft(),right=isRight(),jump=isJump(),dash=isDash(),interact=isInteract();

  if(dash&&!Prev.dash&&P.dashCooldown<=0){
    if(tryDash()){
      P.dashing=true;P.dashTimer=DSH_T;P.dashCooldown=DSH_CD;
      P.vx=P.facing*DSH_V;P.vy=0;
      P.invincible=P.dashTimer;
    }
  }
  Prev.dash=dash;
  if(P.dashing){P.dashTimer-=dt;if(P.dashTimer<=0)P.dashing=false;}
  if(P.dashCooldown>0)P.dashCooldown-=dt;

  if(!P.dashing){P.vx=(left?-SPD:0)+(right?SPD:0);if(left)P.facing=-1;if(right)P.facing=1;}

  if(jump&&!Prev.jump&&P.jumps<P.maxJumps){P.vy=JMP_V;P.jumps++;}
  Prev.jump=jump;

  P.vy=P.dashing?0:Math.min(P.vy+GRAV*dt,22);

  P.prevX=P.x;P.prevY=P.y;P.onGround=false;
  const z=getZone();
  P.x+=P.vx*dt;
  P.x=Math.max(P.w/2,Math.min(z.w-P.w/2,P.x));
  // Hard dungeon boss lock - clamp player inside arena regardless of any other system
  if (State.dungeonBossLockX !== null) P.x = Math.max(P.x, State.dungeonBossLockX + P.w/2);
  P.y+=P.vy*dt;
  P.y=Math.min(z.h,P.y);
  for(let i=0;i<3;i++)for(const pl of z.plats){if(pl._ramp)resolveRamp(pl);else if(pl.solid)resolveAABB(pl);else resolveOneWay(pl);}
  if(P.onGround)P.jumps=0;

  // Portals - all require [E] to activate
  for(const port of(z.portals||[])){
    const inside=P.x+P.w/2>port.x&&P.x-P.w/2<port.x+port.w&&P.y>port.y&&P.y-P.h<port.y+port.h;
    if(!inside)continue;
    if(interact&&!Prev.interact){
      if(port.keyRequired){
        if(FLAGS.dungeonKeys.has(port.keyRequired)){
          startTransition(port.to,port.tx,port.ty);
        } else {
          const KN={fire:'the Flame Echo of this zone',water:'the Tidal Echo of this zone',air:'the Wind Echo of this zone',plants:'the Root Echo of this zone'};
          State.dialogue={
            lines:[
              'This passage was hidden by the elemental spirits before the God took them.',
              'They left keys with the Echoes - the fragments of themselves too small for the God to bind.',
              'Find the Echo of this zone. Do not arrive like a weapon.',
              'Earn what it is holding. Then come back.',
            ],
            index:0, speaker:'[ Sealed Passage ]',
          };
        }
      } else if(port.bossRequired && !FLAGS.bossKilled[port.bossRequired]){
        const ZN={fire:'Guardian of the Flame',water:'Sovereign of the Abyss',
                  air:'Lord of Storms',plants:'Mother of Roots'};
        State.dialogue={
          lines:[
            'This passage is locked.',
            'The elemental spirit beyond it is still bound - still suffering in the shape the God gave it.',
            'Free the '+(ZN[port.bossRequired]||'Guardian')+' first. Then the passage will open.',
          ],
          index:0, speaker:'[ Sealed Passage ]',
        };
      } else {
        startTransition(port.to,port.tx,port.ty);
      }
    }
    break;
  }

  // Big door -- requires all 4 elemental heads placed on the door
  const bd=z.bigDoor;
  if(bd&&interact&&!Prev.interact){
    const dx=Math.abs(P.x-(bd.x+bd.w/2)),dy=Math.abs((P.y-P.h/2)-(bd.y+bd.h/2));
    if(dx<bd.w&&dy<bd.h*1.2){
      if(FLAGS.allHeadsPlaced && FLAGS.doorUnlocked){
        startTransition(bd.to,bd.tx,bd.ty);
      } else if(FLAGS.allHeadsPlaced && !FLAGS.doorUnlocked){
        State.dialogue={
          lines:[
            'The seals are breaking.',
            '[ Wait for the vision to complete... ]',
          ],
          index:0, speaker:'[ The Accord ]',
        };
      } else {
        const placed=Object.entries(FLAGS.bossHeadsPlaced).filter(([,v])=>v).length;
        const killed=[FLAGS.bossKilled.fire,FLAGS.bossKilled.water,FLAGS.bossKilled.air,FLAGS.bossKilled.plants].filter(Boolean).length;
        if(killed===0){
          State.dialogue={
            lines:[
              'This door was sealed by Les Briseurs after the ritual. They locked it from this side and ran.',
              'To break the seals, you need the remains of the four elemental Guardians - what the God left behind when the spirits were freed.',
              'Find the elemental zones. Free what was bound. Bring what remains back here.',
            ],
            index:0, speaker:'[ The Accord ]',
          };
        } else if(killed>0 && placed<4){
          const missing=4-placed;
          State.dialogue={
            lines:[
              `${placed}/4 seals broken.`,
              missing>0 ? `${missing} remain. Return here with each Guardian\'s remains to place them.` : '',
              'The door is listening.',
            ].filter(Boolean),
            index:0, speaker:'[ The Accord ]',
          };
        } else {
          State.dialogue={
            lines:[
              'This door will not move.',
              'Collect the remains of the four elemental Guardians and place them here.',
              'They are the key - and the seal itself.',
            ],
            index:0, speaker:'[ The Accord ]',
          };
        }
      }
    }
  }
  Prev.interact=interact;

  P.animT+=dt;
  if(Math.abs(P.vx)>0.5&&P.onGround&&P.animT%7<dt*1.5)P.animF=(P.animF+1)%4;
  else if(P.animT%30<dt*1.5)P.animF=(P.animF+1)%2;

  updateCamera();
}
