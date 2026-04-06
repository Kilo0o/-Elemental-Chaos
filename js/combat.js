// combat.js - player attack, parry, stamina, 3-strike combo

import { P, State } from './state.js';
import { isAttack, isParry, isUp, isDown, Prev } from './input.js';
import { hitEnemy, notifyKillNearNeutral, projectiles } from './enemies.js';
import { hitBoss } from './bosses.js';
import { getWeaponDamage, getWeaponReach, getWeaponManaCost, getParryBonus, getEquipped, pickupItem } from './items.js';
import { FLAGS } from './gameflags.js';
import { ZONES } from './zones/zones.js';

const STA_ATTACK  = 10;
const STA_DASH    = 18;
const STA_REGEN   = 1.1;
const STA_DELAY   = 22;
const PARRY_BASE  = 16;

// Combo steps: [dmgMult, reachMult, timer, cooldown, color, knockback]
const COMBO_STEPS = [
  { dmgMult:1.0, reachMult:1.0,  timer:10, cooldown:18, color:'#e0e8ff' },
  { dmgMult:1.2, reachMult:1.1,  timer:11, cooldown:16, color:'#ffcc44' },
  { dmgMult:1.7, reachMult:1.35, timer:14, cooldown:28, color:'#ff6622', knockback:true },
];
const COMBO_WINDOW = 42;

let comboStep   = 0;
let comboTimer  = 0;
let comboQueued = false;

export const slashEffects = [];
export function getComboStep()  { return comboStep; }
export function getComboTimer() { return comboTimer; }

export function updateCombat(enemies, dt) {
  const attack = isAttack();
  const parry  = isParry();

  P.staminaRegenTimer = Math.max(0, P.staminaRegenTimer - dt);
  if (P.staminaRegenTimer <= 0)
    P.stamina = Math.min(P.maxStamina, P.stamina + STA_REGEN * dt);

  if (P.postHitInvince > 0) P.postHitInvince -= dt;
  if (P.invincible     > 0) P.invincible     -= dt;

  // ── Block ALL player combat when dialogue is open ─────────────────────────
  if (State.dialogue) {
    Prev.attack = attack;
    Prev.parry  = parry;
    return;
  }

  // Parry
  if (parry && !Prev.parry && !P.parrying && P.stamina >= 8) {
    P.parrying = true;
    P.parryTimer = PARRY_BASE + getParryBonus();
    P.stamina -= 8;
    P.staminaRegenTimer = STA_DELAY;
  }
  Prev.parry = parry;
  if (P.parrying) { P.parryTimer -= dt; if (P.parryTimer <= 0) P.parrying = false; }

  // Attack timers
  if (P.attackCooldown > 0) P.attackCooldown -= dt;
  if (P.attackTimer    > 0) { P.attackTimer -= dt; if (P.attackTimer <= 0) P.attacking = false; }

  // Combo window
  if (comboTimer > 0) {
    comboTimer -= dt;
    if (comboTimer <= 0) { comboStep = 0; comboTimer = 0; comboQueued = false; }
  }

  const wantAttack = attack && !Prev.attack;
  Prev.attack = attack;

  // Lunar artifact: hold Space for rapid fire - fires every cooldown tick
  if (getEquipped() === 'lunar_artifact') {
    if (attack && P.attackCooldown <= 0 && P.stamina >= STA_ATTACK * 0.6) {
      _shootLunar();
    }
    if (State.pendingDrop) { pickupItem(State.pendingDrop); State.pendingDrop = null; }
    for (let i = slashEffects.length-1; i >= 0; i--) {
      slashEffects[i].life -= dt;
      if (slashEffects[i].life <= 0) slashEffects.splice(i,1);
    }
    return;
  }

  // Queue next hit while still swinging
  if (wantAttack && P.attacking && comboStep > 0 && comboStep < COMBO_STEPS.length)
    comboQueued = true;

  const fireNow = (wantAttack && !P.attacking && P.attackCooldown <= 0) ||
                  (comboQueued && !P.attacking && P.attackCooldown <= 0);

  if (fireNow && P.stamina >= STA_ATTACK) {
    comboQueued = false;
    P.attackDir = isUp() ? 'up' : isDown() ? 'down' : 'side';
    _meleeCombo(enemies);
  }

  // Secret pillar
  if (wantAttack && State.currentZoneId === 'cathedral' && !FLAGS.pillarRewardGiven) {
    const pillar = ZONES['cathedral'].pillar;
    if (pillar && Math.abs(P.x - pillar.x) < 80) {
      FLAGS.pillarHits++;
      if (FLAGS.pillarHits >= 15) {
        FLAGS.pillarRewardGiven = true;
        pickupItem('pillar_sword');
        State.dialogue = {
          lines:[
            "[ The stone splits. Something slides free from inside. ]",
            "[ An old blade. Wrapped in cloth, then wrapped in more cloth, then sealed in the wall. ]",
            "[ Whoever hid it here did not want it found easily. ]",
            "[ They wanted it found by someone stubborn enough to keep hitting a wall. ]",
            "[ The Pillar Sword is yours. ]",
          ], index:0, speaker:'[ The Cathedral Remembers ]',
        };
      }
    }
  }

  if (State.pendingDrop) { pickupItem(State.pendingDrop); State.pendingDrop = null; }

  for (let i = slashEffects.length-1; i >= 0; i--) {
    slashEffects[i].life -= dt;
    if (slashEffects[i].life <= 0) slashEffects.splice(i,1);
  }
}

function _meleeCombo(enemies) {
  const step  = COMBO_STEPS[comboStep];
  const manaCost = getWeaponManaCost();
  const hasMana  = manaCost === 0 || P.mana >= manaCost;
  // If no mana, fall back to base sword damage for this swing
  const baseDmg  = hasMana ? getWeaponDamage() : 20;
  const reach    = Math.round(getWeaponReach() * step.reachMult);
  const dmg      = Math.round(baseDmg * step.dmgMult);

  if (manaCost > 0 && hasMana) {
    P.mana = Math.max(0, P.mana - manaCost);
    P.manaFlash = 6;
  }

  P.attacking = true;
  P.attackTimer    = step.timer;
  P.attackCooldown = step.cooldown;
  P.stamina -= STA_ATTACK;
  P.staminaRegenTimer = STA_DELAY;

  // Spawn the slash arc at the right position for each direction
  let sx, sy, sRadius;
  if (P.attackDir === 'up') {
    sx = P.x; sy = P.y - P.h * 1.35; sRadius = reach * 0.55;
  } else if (P.attackDir === 'down') {
    sx = P.x; sy = P.y + 8; sRadius = reach * 0.5;
  } else {
    sx = P.x + P.facing * reach * 0.55; sy = P.y - P.h * 0.5; sRadius = reach * 0.45;
  }
  slashEffects.push({
    x: sx, y: sy, r: sRadius,
    facing: P.facing, life: step.timer + 4,
    color: step.color, step: comboStep,
    dir: P.attackDir,
  });

  // Directional hitboxes
  let hx, hy, hw, hh;
  const isLance = getEquipped() === 'lance_divine';

  if (P.attackDir === 'up') {
    if (isLance) {
      // Diagonal upward stab - narrow column angled forward-up
      hw = P.w * 1.1;
      hh = reach * 1.0;
      hx = P.x + P.facing * P.w * 0.2 - hw / 2;
      hy = P.y - P.h - hh;
    } else {
      // Upward swing - hit above player
      hw = P.w * 2.2;
      hh = reach * 0.9;
      hx = P.x - hw / 2;
      hy = P.y - P.h - hh;
    }
  } else if (P.attackDir === 'down') {
    if (isLance) {
      // Diagonal downward stab - narrow column angled forward-down
      hw = P.w * 1.1;
      hh = reach * 0.85;
      hx = P.x + P.facing * P.w * 0.2 - hw / 2;
      hy = P.y - P.h * 0.2;
    } else {
      // Downward swing - hit below/in-front (useful for aerial stomp or crouching enemies)
      hw = P.w * 2.0;
      hh = reach * 0.7;
      hx = P.x - hw / 2;
      hy = P.y - P.h * 0.3;
    }
  } else {
    if (isLance) {
      // Horizontal thrust - long, narrow stab hitbox directly forward
      hw = reach * 1.1;
      hh = P.h * 0.55;
      hx = P.facing > 0 ? P.x + P.w * 0.4 : P.x - P.w * 0.4 - hw;
      hy = P.y - P.h * 0.78;
    } else {
      // Horizontal swing - hit in front of player
      hw = reach;
      hh = P.h * 1.1;
      hx = P.facing > 0 ? P.x + P.w * 0.3 : P.x - P.w * 0.3 - hw;
      hy = P.y - P.h * 1.05;
    }
  }

  const hitSet = new Set();
  for (const e of enemies) {
    if (e.state==='dead') continue;
    if (e.x+e.w/2>hx && e.x-e.w/2<hx+hw && (e.y-e.h)<hy+hh && e.y>hy) {
      if (!hitSet.has(e)) {
        hitSet.add(e);
        const result = hitEnemy(e, dmg);
        if (result==='killed') notifyKillNearNeutral(enemies, e);
        if (result==='split')  _spawnFragments(e, enemies);
        if (step.knockback) {
          e.vx = P.attackDir === 'up'   ? 0          : P.attackDir === 'down' ? P.facing * 3 : P.facing * 7;
          e.vy = P.attackDir === 'up'   ? -10        : P.attackDir === 'down' ? 6            : -5;
        }
      }
    }
  }
  const boss = State.boss;
  if (boss && !boss.dead) {
    if (boss.x+boss.w/2>hx && boss.x-boss.w/2<hx+hw &&
        (boss.y-boss.h)<hy+hh && boss.y>hy) {
      hitBoss(boss, dmg);
      if (step.knockback && !boss._noKnockback) {
        boss.vx = P.attackDir === 'up'   ? 0          : P.attackDir === 'down' ? P.facing * 2 : P.facing * 4;
        boss.vy = P.attackDir === 'up'   ? -6         : P.attackDir === 'down' ? 4            : 0;
      }
    }
  }

  comboStep = (comboStep + 1) % COMBO_STEPS.length;
  comboTimer = comboStep === 0 ? 0 : COMBO_WINDOW;
}

function _shootLunar() {
  const manaCost = getWeaponManaCost(); // 5 mana per shot
  const hasMana = P.mana >= manaCost;
  P.attackCooldown = 18;
  P.stamina -= STA_ATTACK * 0.6; P.staminaRegenTimer = STA_DELAY;

  if (hasMana) {
    P.mana = Math.max(0, P.mana - manaCost);
    P.manaFlash = 8;
    projectiles.push({ x:P.x + P.facing*16, y:P.y-P.h*0.55, vx:P.facing*14, vy:0,
      damage:35, life:55, color:'#ddeeff', r:7, fromPlayer:true });
  } else {
    // No mana - fires a weak fragment at base damage, no glow
    projectiles.push({ x:P.x + P.facing*16, y:P.y-P.h*0.55, vx:P.facing*10, vy:0,
      damage:10, life:40, color:'#556677', r:5, fromPlayer:true });
  }
}

export function _spawnFragments(e, enemies) {
  for (let i=0;i<2;i++) {
    enemies.push({
      type:'grunt', x:e.x+(i?20:-20), y:e.y, w:14,h:20,
      vx:(i?2:-2), vy:-4, hp:20, maxHp:20, damage:10,
      speed:2.5, aggroRange:250, attackRange:40, attackCooldown:50,
      color:'#100030', accent:'#aa44ff', facing:i?1:-1, state:'chase',
      timer:0, attackTimer:0, stunTimer:0, onGround:false, patrolDir:1, patrolTimer:0,
      isNeutral:false, flies:false, phases:false, ranged:false,
      blocks:false, splits:false, drains:false, keepDistance:0,
      chargeSpeed:0, charging:false, phased:false, phaseTimer:0,
      nearbyKills:0, hintGiven:false, deathMsg:null, xp:4,
    });
  }
}

export function tryDash() {
  if (P.stamina < STA_DASH) return false;
  P.stamina -= STA_DASH; P.staminaRegenTimer = STA_DELAY; return true;
}
