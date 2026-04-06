// enemies.js — enemy definitions, spawning, AI, updates

import { FLAGS } from './gameflags.js';
import { P, State } from './state.js';
import { ZONES } from './zones/zones.js';
import { getDamageReduction } from './items.js';
import { GY, GH } from './constants.js';
import { hitBoss } from './bosses.js';
import { _spawnFragments } from './combat.js';

const GRAV = 0.54;

const TYPES = {
  grunt:      { w:24,h:38,hp:55,  damage:9,  speed:1.6,aggroRange:240,attackRange:40, attackCooldown:72,  xp:10,color:'#8b2020',accent:'#cc3333' },
  archer:     { w:20,h:36,hp:40,  damage:6,  speed:1.1,aggroRange:360,attackRange:350,attackCooldown:105, xp:12,color:'#5a4010',accent:'#c8a020',keepDistance:200 },
  beast:      { w:30,h:28,hp:70,  damage:13, speed:2.0,aggroRange:300,attackRange:50, attackCooldown:90,  xp:14,color:'#4a1040',accent:'#9933cc',chargeSpeed:3.5 },
  neutral:    { w:22,h:36,hp:40,  damage:4,  speed:0.8,aggroRange:0,  attackRange:40, attackCooldown:90,  xp:5, color:'#204030',accent:'#40cc80',isNeutral:true },
  vine:       { w:26,h:40,hp:60,  damage:11, speed:1.3,aggroRange:260,attackRange:50, attackCooldown:90,  xp:18,color:'#103020',accent:'#44cc44' },
  hawk:       { w:28,h:20,hp:45,  damage:10, speed:2.3,aggroRange:320,attackRange:45, attackCooldown:75,  xp:18,color:'#102040',accent:'#44aadd',flies:true },
  wraith:     { w:22,h:40,hp:50,  damage:11, speed:1.8,aggroRange:280,attackRange:45, attackCooldown:85,  xp:18,color:'#041020',accent:'#1166ee',phases:true },
  ember:      { w:24,h:36,hp:58,  damage:14, speed:1.5,aggroRange:250,attackRange:60, attackCooldown:80,  xp:18,color:'#200800',accent:'#ff6600',ranged:true },
  skeleton:   { w:24,h:42,hp:65,  damage:10, speed:1.5,aggroRange:260,attackRange:48, attackCooldown:75,  xp:18,color:'#282828',accent:'#aaaaaa',blocks:true },
  fragment:   { w:20,h:20,hp:35,  damage:15, speed:1.3,aggroRange:320,attackRange:40, attackCooldown:65,  xp:20,color:'#100030',accent:'#aa44ff',splits:true },
  corruption: { w:26,h:38,hp:55,  damage:13, speed:1.5,aggroRange:280,attackRange:50, attackCooldown:80,  xp:20,color:'#200010',accent:'#ff2244',drains:true },
  zombie:     { w:24,h:42,hp:30,  damage:5,  speed:0.6,aggroRange:160,attackRange:44, attackCooldown:100, xp:3, color:'#1a1208',accent:'#5a4a2a' },
};

const ZONE_ENEMIES = {
  plants:  { common:['grunt','archer','beast'], signature:'vine',   neutral:true },
  air:     { common:['archer','grunt','beast'], signature:'hawk',   neutral:true },
  water:   { common:['grunt','archer','beast'], signature:'wraith', neutral:true },
  fire:    { common:['grunt','beast','archer'], signature:'ember',  neutral:true },
  chaos:   { common:['beast','archer','grunt'], signature:null,     neutral:false },
  corrupt: { common:['grunt','beast','archer'], signature:null,     neutral:false },
  cathedral:{ common:[], signature:null, neutral:false },
};

const zoneEnemyCache = new Map();
export let projectiles = [];

// Per-zone base difficulty on top of death penalty multiplier
const ZONE_DIFFICULTY = {
  cathedral:0.9, ruins:0.8,
  fire:1.0, water:1.0, air:1.0, plants:1.0,
  chaos:1.3, corrupt:1.5,
  dungeon_fire:1.15, dungeon_water:1.15, dungeon_air:1.15, dungeon_plants:1.15,
};

function makeEnemy(type, x, y, extra={}) {
  const def = { ...TYPES[type] };
  const baseMult = FLAGS.enemyStatMultiplier;
  const zoneMult = ZONE_DIFFICULTY[FLAGS._currentGeneratingZone] ?? 1.0;
  const mult = baseMult * zoneMult;
  return {
    type, x, y,
    w:def.w, h:def.h,
    vx:0, vy:0,
    hp: Math.round(def.hp * mult),
    maxHp: Math.round(def.hp * mult),
    damage: Math.round(def.damage * mult),
    speed: def.speed,
    aggroRange: def.aggroRange,
    attackRange: def.attackRange,
    attackCooldown: def.attackCooldown,
    xp: def.xp,
    color: def.color,
    accent: def.accent,
    facing: -1,
    state: 'patrol',
    timer: 0, attackTimer: 0, stunTimer: 0,
    onGround: false,
    patrolDir: Math.random()<0.5?1:-1,
    patrolTimer: 0,
    isNeutral: !!def.isNeutral,
    nearbyKills: 0,
    hintGiven: false,
    interactable: false,
    isNeutralTarget: false,
    flies: !!def.flies, phases: !!def.phases, ranged: !!def.ranged,
    blocks: !!def.blocks, splits: !!def.splits, drains: !!def.drains,
    keepDistance: def.keepDistance||0,
    chargeSpeed: def.chargeSpeed||0, charging: false,
    phased: false, phaseTimer: 0,
    deathMsg: null,
    ...extra,
  };
}

function generateRuinsEnemies() {
  return [
    makeEnemy('zombie', 1500, 980),
    makeEnemy('zombie', 3200, 700),
    makeEnemy('zombie', 5400, 700),
    makeEnemy('zombie', 6800, 980),
  ];
}

function generateEnemies(zoneId) {
  FLAGS._currentGeneratingZone = zoneId;
  if (zoneId === 'cathedral') return [];
  if (zoneId === 'ruins') return generateRuinsEnemies();
  if (zoneId === 'corrupt') return [];

  const z = ZONES[zoneId];
  const cfg = ZONE_ENEMIES[zoneId];
  if (!cfg) return [];
  const enemies = [];
  const isElementalZone = ['fire','water','air','plants'].includes(zoneId);

  // Boss anteroom wall sits at x=6600 — keep all enemies well before it
  const BOSS_ZONE_START = 6500;

  const solidPlats = z.plats.filter(p => p.solid && p.w > 100 && p.y < z.h - 100 && !p._bossGate && p.x < BOSS_ZONE_START);
  const spawnPlats = solidPlats.filter((_, i) => i % 2 === 1).slice(0, 40);

  spawnPlats.forEach((pl, i) => {
    const type = cfg.common[i % cfg.common.length];
    const ex = (isElementalZone && Math.random() < 0.3 && cfg.signature) ? cfg.signature : type;
    const spawnX = pl.x + pl.w / 2 + (Math.random()-0.5)*60;
    enemies.push(makeEnemy(ex, spawnX, pl.y));
  });

  const owPlats = z.plats.filter(p => !p.solid && p.y < 500 && p.x < BOSS_ZONE_START).slice(0, 14);
  owPlats.forEach((pl, i) => {
    if (isElementalZone && cfg.signature && i % 2 === 0) {
      enemies.push(makeEnemy(cfg.signature, pl.x + pl.w/2, pl.y));
    } else {
      enemies.push(makeEnemy(cfg.common[i % cfg.common.length], pl.x + pl.w/2, pl.y));
    }
  });

  if (cfg.neutral && isElementalZone && !FLAGS.dungeonHints.has(zoneId)) {
    // Collect all valid ground-level platforms to spawn targets on
    const validGroundPlats = z.plats.filter(p =>
      p.y >= GY - 20 && p.y <= GY + GH + 20 &&
      p.x >= 200 && p.x < BOSS_ZONE_START - 100 &&
      p.w >= 60
    );

    // Pick a platform for the neutral spirit (mid-zone, reachable)
    const spiritPlat = validGroundPlats.find(p => p.x >= 800 && p.x < 3000) ||
                       validGroundPlats[0];
    if (spiritPlat) {
      const nx = spiritPlat.x + spiritPlat.w / 2;
      const ny = spiritPlat.y;

      const neutral = makeEnemy('neutral', nx, ny);
      neutral.damage = 5;
      neutral.speed = 0.9;
      neutral.attackCooldown = 110;
      neutral.aggroRange = 180;
      neutral.state = 'neutral_idle';

      // Spread target enemies across available platforms
      const TARGET_COUNT = 8;
      const shuffled = [...validGroundPlats].sort(() => Math.random() - 0.5);
      const targetPlats = shuffled.slice(0, Math.min(TARGET_COUNT, shuffled.length));

      let actualTargets = 0;
      for (const tp of targetPlats) {
        const ex = tp.x + tp.w / 2 + (Math.random() - 0.5) * 40;
        const ey = tp.y - 5;
        const type = cfg.common[actualTargets % cfg.common.length];
        const enemy = makeEnemy(type, ex, ey);
        enemy.isNeutralTarget = true;
        enemies.push(enemy);
        actualTargets++;
      }
      neutral._totalTargets = actualTargets;
      enemies.push(neutral);
    }
  }

  return enemies;
}

export function getZoneEnemies(zoneId) {
  if (!zoneEnemyCache.has(zoneId)) zoneEnemyCache.set(zoneId, generateEnemies(zoneId));
  return zoneEnemyCache.get(zoneId);
}

export function clearZoneEnemies(zoneId) { zoneEnemyCache.delete(zoneId); }

export function respawnZoneEnemies(zoneId) {
  zoneEnemyCache.delete(zoneId);
  return getZoneEnemies(zoneId);
}

function applyEnemyPhysics(e, plats, dt) {
  if (e.flies) {
    e.x += e.vx * dt;
    e.y += e.vy * dt;
    // Clamp flying enemies inside the zone so they can never escape off-screen
    const zw = ZONES[State.currentZoneId]?.w || 8000;
    const zh = ZONES[State.currentZoneId]?.h || 1120;
    if (e.x < e.w / 2)       { e.x = e.w / 2;       e.vx = Math.abs(e.vx); }
    if (e.x > zw - e.w / 2)  { e.x = zw - e.w / 2;  e.vx = -Math.abs(e.vx); }
    if (e.y < e.h)            { e.y = e.h;            e.vy = Math.abs(e.vy); }
    if (e.y > zh - 50)        { e.y = zh - 50;        e.vy = -Math.abs(e.vy); }
    return;
  }
  e.vy = Math.min(e.vy + GRAV*dt, 18);
  e.x += e.vx*dt; e.y += e.vy*dt;
  e.onGround = false;
  for (const pl of plats) {
    if (!pl.solid) {
      const el=e.x-e.w/2, er=e.x+e.w/2;
      if (er>pl.x && el<pl.x+pl.w && e.vy>=0 && (e.y-e.h)<=pl.y+2 && e.y>=pl.y-1) {
        e.y=pl.y; e.vy=0; e.onGround=true;
      }
    } else {
      const hw=e.w/2,hh=e.h/2, ecx=e.x,ecy=e.y-hh;
      const pcx=pl.x+pl.w/2,pcy=pl.y+pl.h/2;
      const ox=(hw+pl.w/2)-Math.abs(ecx-pcx), oy=(hh+pl.h/2)-Math.abs(ecy-pcy);
      if(ox>0&&oy>0){
        if(ox<oy){e.x+=ecx<pcx?-ox:ox;e.vx=0;}
        else{if(ecy<pcy){e.y=pl.y;e.vy=0;e.onGround=true;}else{e.y=pl.y+pl.h+e.h;e.vy=0;}}
      }
    }
  }
}

export function updateEnemies(enemies, plats, dt) {
  const dx = P.x, dy = P.y - P.h/2;
  projectiles = projectiles.filter(proj => {
    proj.x += proj.vx*dt; proj.y += proj.vy*dt;
    proj.life -= dt;
    return proj.life > 0 && proj.x > 0 && proj.x < 10000;
  });

  for (const e of enemies) {
    if (e.state === 'dead') continue;
    if (e.attackTimer > 0) e.attackTimer -= dt;
    if (e.stunTimer > 0) { e.stunTimer -= dt; if(e.stunTimer<=0) e.state='patrol'; }

    if (e.phases) {
      e.phaseTimer -= dt;
      if (e.phaseTimer <= 0) { e.phased = !e.phased; e.phaseTimer = 90; }
      if (e.phased) { applyEnemyPhysics(e, plats, dt); continue; }
    }

    const distX = dx - e.x, distY = dy - e.y;
    const dist = Math.sqrt(distX*distX + distY*distY);

    if (e.isNeutral) {
      if (e.state === 'neutral_idle') {
        // Neutral spirit patrols peacefully. If player walks very close, it
        // backs away or nudges them — it does NOT deal ranged damage.
        e.patrolTimer = (e.patrolTimer || 0) - dt;
        if (e.patrolTimer <= 0) { e.patrolDir = (e.patrolDir || 1) * -1; e.patrolTimer = 80 + Math.random() * 80; }
        e.vx = e.patrolDir * e.speed * 0.4;
        e.facing = e.patrolDir;
        // Back away if player is very close (< 80px), mild melee if touching
        if (dist < 80) {
          const pushDir = distX > 0 ? -1 : 1; // move away from player
          e.vx = pushDir * e.speed * 0.7;
          e.facing = -pushDir;
          // Only deal contact damage when essentially touching
          if (dist < e.attackRange && e.attackTimer <= 0) {
            e.attackTimer = e.attackCooldown * 2.5;
            if (P.postHitInvince <= 0 && !P.parrying) _dealDamageToPlayer(Math.round(e.damage * 0.4));
          }
        }
        applyEnemyPhysics(e, plats, dt);
        continue;
      } else if (e.state === 'neutral_ready') {
        e.vx *= 0.85;
        applyEnemyPhysics(e, plats, dt);
        continue;
      } else if (e.state === 'neutral_hostile') {
        const nhDir = distX > 0 ? 1 : -1;
        e.facing = nhDir;
        // Chase player actively while hostile
        if (dist > 600) { e.state = 'neutral_idle'; e.vx = 0; applyEnemyPhysics(e, plats, dt); continue; }
        if (dist < e.attackRange + 6) {
          e.vx *= 0.8;
          if (e.attackTimer <= 0) {
            e.attackTimer = e.attackCooldown * 1.2;
            if (P.postHitInvince <= 0 && !P.parrying) _dealDamageToPlayer(Math.round(e.damage * 0.75));
            else if (P.parrying) { e.stunTimer = 60; e.state = 'stunned'; }
          }
        } else {
          e.vx = nhDir * e.speed * 0.9;
        }
        applyEnemyPhysics(e, plats, dt);
        continue;
      }
    }

    switch(e.state) {
      case 'patrol': {
        e.patrolTimer -= dt;
        if (e.patrolTimer <= 0) { e.patrolDir *= -1; e.patrolTimer = 60+Math.random()*60; }
        e.vx = e.patrolDir * e.speed * 0.5;
        e.facing = e.patrolDir;
        if (dist < e.aggroRange && e.aggroRange > 0) e.state = 'chase';
        break;
      }
      case 'chase': {
        if (dist > e.aggroRange * 1.5) { e.state='patrol'; break; }
        if (dist < e.attackRange) { e.state='attack'; break; }
        const dir = distX > 0 ? 1 : -1;
        e.facing = dir;
        if (e.keepDistance && dist < e.keepDistance) e.vx = -dir * e.speed;
        else if (e.chargeSpeed && dist < 200) { e.vx = dir * e.chargeSpeed; e.charging = true; }
        else { e.vx = dir * e.speed; e.charging = false; }
        if (e.flies) e.vy = distY > 0 ? e.speed : -e.speed;
        if (e.ranged && dist < e.attackRange) e.state = 'attack';
        break;
      }
      case 'attack': {
        if (dist > e.attackRange * 1.4 && !e.ranged) { e.state='chase'; break; }
        if (e.attackTimer <= 0) {
          e.attackTimer = e.attackCooldown;
          if (e.ranged || e.type==='archer') {
            _shootProjectile(e);
          } else {
            // AABB check — only damage when bodies actually overlap
            const aabbX = Math.abs(distX) < (P.w / 2 + e.w / 2 + 2);
            const aabbY = Math.abs(distY + e.h / 2) < (P.h / 2 + e.h / 2 + 4);
            if (aabbX && aabbY && P.postHitInvince<=0 && !P.parrying) {
              _dealDamageToPlayer(e.damage);
            } else if (P.parrying && P.postHitInvince<=0) {
              e.stunTimer = 80; e.state='stunned';
            }
          }
        }
        // Nudge toward player while in attack state if not yet in contact range
        const contactDist = P.w / 2 + e.w / 2 + 4;
        if (!e.ranged && Math.abs(distX) > contactDist) {
          e.vx = (distX > 0 ? 1 : -1) * Math.min(e.speed * 0.6, Math.abs(distX) * 0.15);
        } else {
          e.vx *= 0.7;
        }
        break;
      }
      case 'stunned': e.vx *= 0.7; break;
    }

    // ── Per-type special behaviors ───────────────────────────────────────────
    if (e.state !== 'dead' && e.state !== 'stunned') {

      // ── GRUNT: Shield bash charge ──────────────────────────────────────────
      if (e.type === 'grunt') {
        e.blocking = dist < 100 && e.onGround;
        if (e._bashWindup === undefined) e._bashWindup = 0;
        if (e._bashCooldown === undefined) e._bashCooldown = 0;
        e._bashCooldown = Math.max(0, e._bashCooldown - dt);
        if (e._bashWindup > 0) {
          e._bashWindup -= dt; e.vx = 0;
          if (e._bashWindup <= 0) { // release the charge
            e.vx = e.facing * 7; e._bashMissTimer = 30;
          }
        } else if (e._bashMissTimer > 0) {
          e._bashMissTimer -= dt;
          if (e._bashMissTimer <= 0) { e.stunTimer = 40; e.state = 'stunned'; }
        } else if (dist > 80 && dist < 260 && e.onGround && e._bashCooldown <= 0 && e.state==='chase' && Math.random()<0.004*dt) {
          e._bashWindup = 45; e._bashCooldown = 280;
          e.vx = 0;
        }
        if (e._raging === undefined && e.hp < e.maxHp * 0.3) {
          e._raging = true; e.speed = Math.min(e.speed*1.4, 3.5);
        }
      }

      // ── ARCHER: Backflip + charged shot ───────────────────────────────────
      if (e.type === 'archer') {
        if (e._chargedShot === undefined) e._chargedShot = 0;
        if (e._backflipTimer === undefined) e._backflipTimer = 0;
        e._backflipTimer = Math.max(0, e._backflipTimer - dt);
        // Backflip when player too close
        if (dist < 100 && e.onGround && e._backflipTimer <= 0) {
          e.vy = -7; e.vx = -e.facing * 3.5;
          e._backflipTimer = 150;
          e.attackTimer = 30; // fire while in air
        }
        // Charge shot when player is far and still
        if (dist > 200 && e.state === 'attack') {
          e._chargedShot = (e._chargedShot||0) + dt;
          if (e._chargedShot > 70) { _shootProjectile(e); e.attackTimer = e.attackCooldown; }
        } else if (e.state !== 'attack') {
          e._chargedShot = 0;
        }
      }

      // ── BEAST: Pounce + rage trail ─────────────────────────────────────────
      if (e.type === 'beast') {
        if (e._pounceTimer === undefined) e._pounceTimer = 0;
        e._pounceTimer = Math.max(0, e._pounceTimer - dt);
        if (dist > 80 && dist < 380 && e.onGround && e._pounceTimer <= 0 && e.state==='chase' && Math.random()<0.005*dt) {
          const pdx = P.x-e.x, pdy = (P.y-P.h/2)-(e.y-e.h/2);
          const plen = Math.sqrt(pdx*pdx+pdy*pdy)||1;
          e.vx = (pdx/plen)*9; e.vy = -8;
          e._pouncing = true; e._pounceTimer = 200;
        }
        if (e._pouncing && e.onGround) {
          e._pouncing = false;
          // Shockwave hitbox: small circle around landing spot
          const sdx = Math.abs(P.x-e.x), sdy = Math.abs((P.y-P.h/2)-(e.y-e.h/2));
          if (sdx < 60 && sdy < 40 && P.postHitInvince<=0 && !P.parrying) _dealDamageToPlayer(Math.round(e.damage*1.2));
        }
        if (!e._raging && e.hp < e.maxHp * 0.5) {
          e._raging = true; e.speed *= 1.5; e.chargeSpeed = (e.chargeSpeed||3)*1.5;
        }
      }

      // ── VINE: Stays rooted, root traps tick ───────────────────────────────
      if (e.type === 'vine') {
        e.vx = 0; // rooted in place — never walks
        if (e._rootTraps) {
          e._rootTraps = e._rootTraps.filter(trap => {
            if (trap.triggered) return false;
            trap.life -= dt;
            if (trap.life <= 0) return false;
            // Check player collision
            if (Math.abs(P.x-trap.x)<22 && Math.abs(P.y-trap.y)<20) {
              trap.triggered = true;
              P.speed = (P.speed||0) * 0.5; // slow player
              setTimeout(()=>{ P.speed = undefined; }, 2500);
              _dealDamageToPlayer(Math.round(e.damage*0.3));
            }
            return true;
          });
        }
      }

      // ── HAWK: Dive bomb + figure-8 orbit ─────────────────────────────────
      if (e.type === 'hawk') {
        if (e._diveTimer === undefined) e._diveTimer = 0;
        e._diveTimer = Math.max(0, e._diveTimer - dt);
        // Figure-8 flight when chasing
        if (e.state==='chase' && !e._diving) {
          const targetY = (P.y - 180) + Math.sin(Date.now()*0.001)*60;
          e.vy += (targetY - e.y) * 0.012;
          e.vy = Math.max(-5, Math.min(5, e.vy));
        }
        // Dive bomb from above
        if (!e._diving && e._diveTimer<=0 && e.y < P.y-100 && dist<300 && Math.random()<0.003*dt) {
          e._diving = true; e._diveTimer = 200;
          const pdx=P.x-e.x, pdy=P.y-e.y, plen=Math.sqrt(pdx*pdx+pdy*pdy)||1;
          e.vx=(pdx/plen)*11; e.vy=(pdy/plen)*11;
        }
        if (e._diving && Math.abs(e.y-P.y)<30) { // pull up after reaching player level
          e._diving = false; e.vy = -6;
        }
        if (e.hp < e.maxHp*0.5 && !e._enraged) { e._enraged=true; e.speed*=1.4; }
      }

      // ── WRAITH: Phase blink with decoy ────────────────────────────────────
      if (e.type === 'wraith') {
        if (e._blinkTimer === undefined) e._blinkTimer = 180;
        if (e._blinkFlash === undefined) e._blinkFlash = 0;
        e._blinkTimer = Math.max(0, e._blinkTimer - dt);
        e._blinkFlash = Math.max(0, e._blinkFlash - dt);
        if (e._blinkTimer <= 0 && dist < 320 && dist > 50) {
          e._blinkTimer = 180 + Math.random()*80;
          // Leave decoy at old position
          e._decoy = { x:e.x, y:e.y, life:50 };
          // Teleport behind player
          e.x = P.x + (Math.random()<0.5?-80:80); e.y = P.y - 20;
          e._blinkFlash = 18; e.state='attack';
        }
        // Phase cycle
        if (!e.phases) { e.phases = true; }
      }

      // ── EMBER: Lava pool + overheat ───────────────────────────────────────
      if (e.type === 'ember') {
        if (e._lavaTimer === undefined) e._lavaTimer = 200;
        if (e._footprintTimer === undefined) e._footprintTimer = 0;
        e._lavaTimer = Math.max(0, e._lavaTimer - dt);
        e._footprintTimer = Math.max(0, e._footprintTimer - dt);
        if (e._lavaTimer <= 0 && e.onGround) {
          e._lavaTimer = 280 + Math.random()*80;
          e._lavaPool = { x:e.x, y:e.y+2, r:55, life:180 };
        }
        if (e._lavaPool) {
          e._lavaPool.life -= dt;
          if (e._lavaPool.life <= 0) e._lavaPool = null;
          else if (e._lavaPool) {
            const lpdx=Math.abs(P.x-e._lavaPool.x), lpdy=Math.abs(P.y-e._lavaPool.y);
            if (lpdx < e._lavaPool.r && lpdy < 20 && P.postHitInvince<=0)
              _dealDamageToPlayer(Math.round(e.damage*0.12));
          }
        }
        if (Math.abs(e.vx)>0.5) { e._footprintTimer=20; e._footX=e.x; }
        // Overheat: spark burst when player too close
        e._overheating = dist < 50;
        if (e._overheating && P.postHitInvince<=0 && !P.parrying && e.attackTimer<=0) {
          _dealDamageToPlayer(Math.round(e.damage*0.3));
          e.attackTimer = 60;
        }
      }

      // ── SKELETON: Shield block, bone throw, spin ─────────────────────────
      if (e.type === 'skeleton') {
        e.blocking = !!e.blocks;
        if (e._spinAttack === undefined) e._spinAttack = 0;
        if (e._spinTimer === undefined) e._spinTimer = 0;
        e._spinAttack = Math.max(0, e._spinAttack - dt);
        e._spinTimer = Math.max(0, e._spinTimer - dt);
        // Bone throw when far
        if (dist > 180 && e.attackTimer <= 0 && e.state==='chase') {
          e.attackTimer = e.attackCooldown;
          _shootProjectile(e);
        }
        // Spin attack when close
        if (dist < 55 && e._spinTimer <= 0 && e.onGround) {
          e._spinAttack = 30; e._spinTimer = 240;
          if (dist < 60 && P.postHitInvince<=0 && !P.parrying) _dealDamageToPlayer(Math.round(e.damage*1.5));
        }
        // Counter after parry block
        if (e._blockTimer !== undefined) {
          e._blockTimer = Math.max(0, e._blockTimer - dt);
          const facingPlayer = (P.x > e.x) === (e.facing > 0);
          if (!facingPlayer && P.parrying && dist < e.attackRange && e._blockTimer <= 0) {
            e._blockTimer = 120; e.attackTimer = 0;
          }
        } else e._blockTimer = 0;
      }

      // ── FRAGMENT: Orbit + phase-blink to new center ──────────────────────
      if (e.type === 'fragment') {
        if (e._orbitX === undefined) { e._orbitX = e.x; e._orbitY = e.y; e._orbitAngle = 0; e._orbitTimer = 0; }
        e._orbitAngle += 0.025 * dt;
        e._orbitTimer = Math.max(0, e._orbitTimer - dt);
        const orRadius = 70;
        const targetX = e._orbitX + Math.cos(e._orbitAngle) * orRadius;
        const targetY = e._orbitY + Math.sin(e._orbitAngle) * orRadius * 0.5;
        e.vx += (targetX - e.x) * 0.08;
        e.vy += (targetY - e.y) * 0.08;
        e.vx *= 0.85; e.vy *= 0.85;
        // Teleport orbit center toward player every 8s
        if (e._orbitTimer <= 0) {
          e._orbitTimer = 480 + Math.random()*120;
          e._orbitX = P.x + (Math.random()-0.5)*120;
          e._orbitY = P.y - 80;
        }
        // Override chase/attack states
        if (e.state==='chase' || e.state==='attack') {
          if (e.attackTimer <= 0) { _shootProjectile(e); e.attackTimer = e.attackCooldown * 1.5; }
        }
      }

      // ── CORRUPTION: Ring pulse + mana drain + mark ────────────────────────
      if (e.type === 'corruption') {
        if (e._ringTimer === undefined) e._ringTimer = 200;
        if (e._drainPulse === undefined) e._drainPulse = 0;
        e._ringTimer = Math.max(0, e._ringTimer - dt);
        e._drainPulse = Math.max(0, e._drainPulse - dt);
        if (e._ringTimer <= 0 && dist < 300) {
          e._ringTimer = 280; e._drainPulse = 20;
          _shootProjectile(e); e.attackTimer = e.attackCooldown;
        }
        // Mana drain aura
        if (dist < 150 && P.mana > 0) {
          P.mana = Math.max(0, P.mana - 0.04*dt);
          P.manaFlash = 4;
        }
        // Teleport when hit (handled in hitEnemy via _teleportOnHit flag)
        if (e._justHit) {
          e._justHit = false;
          if (Math.random() < 0.5) {
            e.x += (Math.random()-0.5)*200; e.y = Math.min(e.y, P.y-20);
          }
        }
      }

      // ── ZOMBIE: Grab + horde call ──────────────────────────────────────────
      if (e.type === 'zombie') {
        if (e._grabTimer === undefined) e._grabTimer = 0;
        e._grabTimer = Math.max(0, e._grabTimer - dt);
        e._grabbing = e._grabTimer > 0;
        // Grab when touching
        if (dist < 36 && e._grabTimer <= 0 && P.postHitInvince <= 0 && !P.parrying) {
          e._grabTimer = 80;
          P.postHitInvince = 80;
          P.speed = (P.speed||0) * 0.3;
          setTimeout(()=>{ P.speed = undefined; }, 1800);
          _dealDamageToPlayer(Math.round(e.damage*0.6));
        }
        // Horde call: on first aggro, awaken nearby zombies
        if (e.state==='chase' && !e._howardCalled) {
          e._howardCalled = true;
          // Handled externally by game loop — flag for other zombies
          e._emitHordeCall = true;
        }
        // Stumble
        if (e._stumbleTimer === undefined) e._stumbleTimer = 0;
        e._stumbleTimer = Math.max(0, e._stumbleTimer - dt);
        if (e._stumbleTimer <= 0 && e.state==='chase' && Math.random()<0.002*dt) {
          e._stumbleTimer = 80; e.vx = 0; e.state='patrol';
        }
      }
    }

    // Zombie horde call propagation
    if (e._emitHordeCall && e.type==='zombie') {
      e._emitHordeCall = false;
      for (const other of enemies) {
        if (other !== e && other.type==='zombie' && other.state!=='dead') {
          const odx = other.x-e.x, ody = other.y-e.y;
          if (Math.sqrt(odx*odx+ody*ody) < 400) other.state='chase';
        }
      }
    }

    // Projectile bounce physics
    for (const proj of projectiles) {
      if (proj._bounces > 0) {
        if (proj.y >= GY - 4 && proj.vy > 0) {
          proj.vy = -Math.abs(proj._bounceVy || 2);
          proj._bounces--;
        }
      }
      if (proj._isBone) proj._spin = (proj._spin||0) + 0.25;
    }

        applyEnemyPhysics(e, plats, dt);

    // Kill any enemy that falls out of the world (can't be reached by player)
    if (e.y > ZONES[State.currentZoneId]?.h + 100) {
      e.hp = 0; e.state = 'dead';
      notifyKillNearNeutral(enemies, e);
    }
  } // end for (const e of enemies)

  // Player projectile hits
  for (const proj of projectiles) {
    if (!proj.fromPlayer || proj.life <= 0) continue;
    // Check enemies
    for (const e of enemies) {
      if (e.state === 'dead') continue;
      if (proj.x > e.x - e.w/2 && proj.x < e.x + e.w/2 &&
          proj.y > e.y - e.h   && proj.y < e.y) {
        const result = hitEnemy(e, proj.damage);
        if (result === 'killed') notifyKillNearNeutral(enemies, e);
        if (result === 'split')  _spawnFragments(e, enemies);
        proj.life = -1;
        break;
      }
    }
    if (proj.life <= 0) continue;
    // Check boss
    const boss = State.boss;
    if (boss && !boss.dead) {
      if (proj.x > boss.x - boss.w/2 && proj.x < boss.x + boss.w/2 &&
          proj.y > boss.y - boss.h   && proj.y < boss.y) {
        hitBoss(boss, proj.damage);
        proj.life = -1;
      }
    }
  }

  // Enemy projectile hits player
  for (const proj of projectiles) {
    if (proj.fromPlayer) continue;
    if (State.dialogue) continue; // no damage during dialogue
    if (P.postHitInvince > 0 || P.invincible > 0) continue;
    if (P.parrying) { proj.life=-1; continue; }
    if (proj.x > P.x-P.w/2 && proj.x < P.x+P.w/2 && proj.y > P.y-P.h && proj.y < P.y) {
      _dealDamageToPlayer(proj.damage);
      proj.life = -1;
    }
  }
}

export function notifyKillNearNeutral(enemies, killedEnemy) {
  if (!killedEnemy.isNeutralTarget) return;
  // Count how many neutral targets are still alive in the zone
  const totalTargets = enemies.filter(e => e.isNeutralTarget).length;
  const deadTargets  = enemies.filter(e => e.isNeutralTarget && e.state === 'dead').length;
  const allDead = deadTargets >= totalTargets;

  for (const e of enemies) {
    if (!e.isNeutral || e.state === 'dead') continue;
    e.nearbyKills = (e.nearbyKills || 0) + 1;
    // Become interactable after 3 kills OR when all targets are eliminated
    if ((e.nearbyKills >= 3 || allDead) && !e.interactable) {
      e.interactable = true;
      e.state = 'neutral_ready';
    } else if (allDead && e.state !== 'neutral_ready') {
      // Force passive even if already interactable
      e.state = 'neutral_ready';
    }
  }
}

function _shootProjectile(e) {
  const toPlayerX = P.x - e.x, toPlayerY = (P.y - P.h/2) - (e.y - e.h/2);
  const dist = Math.sqrt(toPlayerX*toPlayerX + toPlayerY*toPlayerY) || 1;
  const nx = toPlayerX/dist, ny = toPlayerY/dist;

  switch(e.type) {
    case 'ember': {
      const vx = e.facing * 7;
      const ball = { x:e.x+e.facing*e.w/2, y:e.y-e.h*0.55, vx, vy:-1.5,
        damage:Math.round(e.damage*0.85), life:140, color:'#ff6600', r:6,
        fromEnemy:true, _bounces:2, _bounceVy:2 };
      projectiles.push(ball);
      setTimeout(()=> projectiles.push({ x:e.x+e.facing*e.w/2, y:e.y-e.h*0.5,
        vx:nx*8, vy:ny*8, damage:Math.round(e.damage*0.7), life:90,
        color:'#ff8800', r:5, fromEnemy:true }), 200);
      break;
    }
    case 'hawk': {
      projectiles.push({ x:e.x, y:e.y-e.h/2, vx:nx*10, vy:ny*10,
        damage:Math.round(e.damage*0.85), life:65, color:'#44aadd', r:4, fromEnemy:true });
      setTimeout(()=> projectiles.push({ x:e.x, y:e.y-e.h/2, vx:nx*10+1, vy:ny*10,
        damage:Math.round(e.damage*0.75), life:65, color:'#44aadd', r:4, fromEnemy:true }), 120);
      break;
    }
    case 'wraith': {
      for (let i=-1;i<=1;i++) {
        const angle = Math.atan2(toPlayerY, toPlayerX) + i*0.4;
        projectiles.push({ x:e.x, y:e.y-e.h*0.6, vx:Math.cos(angle)*7, vy:Math.sin(angle)*7,
          damage:Math.round(e.damage*0.65), life:100, color:'#1166ee', r:5, fromEnemy:true });
      }
      break;
    }
    case 'vine': {
      projectiles.push({ x:e.x+e.facing*e.w/2, y:e.y-e.h*0.7, vx:e.facing*5, vy:-3.5,
        damage:Math.round(e.damage*0.9), life:130, color:'#44cc44', r:7,
        fromEnemy:true, _gravity:0.08, _isVineLash:true });
      if (!e._rootTraps) e._rootTraps = [];
      if (e._rootTraps.length < 3)
        e._rootTraps.push({ x:P.x+(Math.random()-0.5)*60, y:P.y, triggered:false, life:200 });
      break;
    }
    case 'archer': {
      if (e._chargedShot > 0) {
        projectiles.push({ x:e.x+e.facing*e.w/2, y:e.y-e.h*0.55, vx:nx*12, vy:ny*3,
          damage:Math.round(e.damage*1.8), life:120, color:'#ffee44', r:8,
          fromEnemy:true, _piercing:true });
        e._chargedShot = 0;
      } else {
        for (let i=-1;i<=1;i++)
          projectiles.push({ x:e.x+e.facing*e.w/2, y:e.y-e.h*0.55, vx:e.facing*8.5, vy:i*1.8,
            damage:Math.round(e.damage*0.6), life:85, color:'#c8a020', r:4, fromEnemy:true });
      }
      if (!e._arrowTraps) e._arrowTraps = [];
      if (e._arrowTraps.length < 4 && Math.random()<0.25)
        e._arrowTraps.push({ x:e.x, y:e.y+2, triggered:false });
      break;
    }
    case 'skeleton': {
      projectiles.push({ x:e.x+e.facing*e.w/2, y:e.y-e.h*0.5, vx:e.facing*6.5, vy:-1.5,
        damage:Math.round(e.damage*0.9), life:100, color:'#a0a080', r:5,
        fromEnemy:true, _isBone:true, _spin:0 });
      break;
    }
    case 'fragment': {
      const baseAngle = Math.atan2(e.y-(e._orbitY||e.y), e.x-(e._orbitX||e.x));
      for (let i=0;i<4;i++) {
        const a = baseAngle + i*Math.PI/2;
        projectiles.push({ x:e.x, y:e.y-e.h/2, vx:Math.cos(a)*6, vy:Math.sin(a)*6,
          damage:Math.round(e.damage*0.7), life:80, color:'#aa44ff', r:4, fromEnemy:true });
      }
      break;
    }
    case 'corruption': {
      for (let i=0;i<6;i++) {
        const a = (i/6)*Math.PI*2;
        projectiles.push({ x:e.x, y:e.y-e.h*0.5, vx:Math.cos(a)*4, vy:Math.sin(a)*4,
          damage:Math.round(e.damage*0.5), life:80, color:'#ff2244', r:6, fromEnemy:true });
      }
      break;
    }
    default:
      projectiles.push({ x:e.x+e.facing*e.w/2, y:e.y-e.h/2, vx:e.facing*7, vy:0,
        damage:Math.round(e.damage*0.8), life:90, color:e.accent, r:5, fromEnemy:true });
  }
}

function _dealDamageToPlayer(dmg) {
  if (P.invincible > 0 || P.postHitInvince > 0) return;
  if (State.dialogue) return; // no damage during dialogue
  const reduction = getDamageReduction();
  const final = Math.round(dmg * (1 - reduction));
  P.hp = Math.max(0, P.hp - final);
  P.postHitInvince = 55;
  P.hpFlash = 12;
  if (P.hp <= 0 && !P.dead) { P.dead = true; P.deathX=P.x; P.deathY=P.y; }
}

export function hitEnemy(e, damage, knockback=4) {
  if (e.state==='dead') return false;
  if (e.blocks && e.facing !== (P.x>e.x?-1:1)) damage = Math.round(damage * 0.3);
  e.hp -= damage;
  e.stunTimer = 18; e.state = 'stunned';
  if (e.type === 'corruption') e._justHit = true;
  e.vx = (P.x < e.x ? 1 : -1) * knockback;
  if (e.isNeutral && e.state !== 'neutral_hostile' && e.state !== 'neutral_ready') {
    e.state = 'neutral_hostile';
    e.deathMsg = "...I am sorry.";
    e.aggroRange = 300;
  }
  if (e.hp <= 0) {
    e.state = 'dead'; e.hp = 0;
    if (e.splits) return 'split';
    return 'killed';
  }
  return 'hit';
}