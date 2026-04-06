// state.js — all mutable runtime state

export const P = {
  x: 4000, y: 700, w: 22, h: 44,
  vx: 0, vy: 0, onGround: false,
  facing: 1, jumps: 0, maxJumps: 2,
  prevX: 2500, prevY: 700,

  dashing: false, dashTimer: 0, dashCooldown: 0,
  invincible: 0,

  animT: 0, animF: 0,

  hp: 120, maxHp: 120,
  mana: 100, maxMana: 100,
  stamina: 120, maxStamina: 120,
  staminaRegenTimer: 0,

  hpRegenTimer: 0, manaRegenTimer: 0,
  hpFlash: 0, manaFlash: 0,

  attacking: false, attackTimer: 0, attackCooldown: 0, attackDir: 'side',
  parrying: false, parryTimer: 0,
  postHitInvince: 0,

  dead: false,
  deathX: 0, deathY: 0,
};

export const CAM = { x: 0, y: 0 };

export const State = {
  // ── Title screen ──────────────────────────────────────────────────────────
  titleScreen: true,
  titlePhase: 'intro',   // 'intro' | 'ready' | 'fade'
  titleTimer: 0,
  titleFade: 0,          // 0→1 fade to game

  currentZoneId: 'cathedral',
  fade: 0, fadeDir: 0, fadeTarget: null,

  showDeathScreen: false,
  deathChoice: null,

  dialogue: null,

  boss: null,
  bossRoomLocked: false,  // true from arena entry until boss is killed or reset
  dungeonBossLockX: null, // when set, physics hard-clamps P.x >= this value
  pendingDrop: null,
  pendingHeadDrop: null,  // { itemId, x, y } — head on ground after boss kill
  pendingFinalCutscene: null, // 'bad' | 'true' — queued until dialogue clears
  headDrops: {},          // { zoneId: { itemId, x, y, collected } } — persists across visits

  endingType: null,
  showEnding: false,

  inventoryOpen: false,
  inventorySelected: 0,   // flat index into FLAGS.inventory
  inventoryTab: 'items',  // 'items' | 'weapons'

  // ── Cutscene system ──────────────────────────────────────────────────────
  // cutscene: null | { type, phase, timer, data }
  cutscene: null,
};
