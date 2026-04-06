# Elemental Chaos

> *"Five lights. A circle. Each distinct: fire, water, wind, root, and something at the center that held them all in place."*

**Elemental Chaos** is a browser-based 2D action-platformer built entirely with vanilla JavaScript and the HTML5 Canvas API — no frameworks, no game engines, no external dependencies. It is a metroidvania / soulslike hybrid: interconnected zones, stamina-gated combat, bonfire-style rest points, multi-phase bosses with pre-fight dialogue, and a death penalty that makes enemies permanently harder after your first mistake.

**Genre:** Metroidvania / action platformer with soulslike elements. Closest in feel to Hollow Knight.

---

## Table of Contents

1. [How to Run](#how-to-run)
2. [Game Overview & Lore](#game-overview--lore)
3. [World Map & Zones](#world-map--zones)
4. [Controls](#controls)
5. [Combat System](#combat-system)
6. [Progression & Items](#progression--items)
7. [Bosses](#bosses)
8. [The Two Endings](#the-two-endings)
9. [Secrets & Hidden Content](#secrets--hidden-content)
10. [Code Architecture](#code-architecture)
    - [Entry Point & Module System](#entry-point--module-system)
    - [The Game Loop](#the-game-loop)
    - [Physics Engine](#physics-engine)
    - [Combat System (Code)](#combat-system-code)
    - [Enemy AI](#enemy-ai)
    - [Boss System](#boss-system)
    - [State Management](#state-management)
    - [The Rendering Pipeline](#the-rendering-pipeline)
    - [Input System](#input-system)
    - [Zone Architecture](#zone-architecture)
    - [Cutscene Engine](#cutscene-engine)
    - [Puzzle System](#puzzle-system)
    - [Moonfire (Rest Points)](#moonfire-rest-points)
    - [The Flag System](#the-flag-system)
11. [Technology Choices](#technology-choices)

---

## How to Run

The game uses native ES Modules and **cannot be opened directly from the filesystem** (browsers block module imports on `file://` origins). Serve it with any local HTTP server:

```bash
npx serve elemental_chaos_final
```

Then open `http://localhost:3000` in any modern browser (Chrome, Firefox, Edge). A loading bar animates on entry, the title screen appears, and the game begins on any key press.

---

## Game Overview & Lore

The world was not destroyed by gods. It was destroyed by scholars.

A sect called **Les Briseurs** spent generations studying the void between elements — the space where no spirit dwelled. They found something there: a presence they named **Le Vide Primordial**, older than creation. They performed a ritual in the Cathedral's catacombs to pull it through, believing they were extracting raw energy they could shape.

What came through was **Le Dieu du Chaos** — the God of Chaos. It did not destroy them. It fulfilled them. The four most devoted Briseurs were fused with the elements they had sought to master, stripped of their humanity, and left as the **Elemental Guardians**: bound, suffering, powerful in all the wrong ways. The most faithful became the **Chosen of Chaos**. The rest became nothing.

The God then spread outward and did something worse than burning the world — it made people forget what the world had been.

Five elemental spirits once kept the world in balance through the **Accord Primordial**. Now four of them are imprisoned in bodies the God gave them. The fifth — Balance itself — dispersed into the Cathedral stone, into a hidden artifact, and into someone who found it and then stopped moving because she was afraid of what she might do with it.

That someone is **Lunaire**. She is waiting in the Cathedral when you arrive. You do not remember how you got there. No one does.

Your path: find the four Elemental Echoes (fragments of the spirits too small for the God to bind), earn their dungeon keys, collect four divine artifacts, free the four Guardians, and close the door the Briseurs opened — properly, from the inside.

---

## World Map & Zones

The world has 13 interconnected zones. The minimap in the top-right shows 5 main zones (Cathedral + 4 elemental). All other zones are hidden from the minimap.

| Zone | Type | Description |
|------|------|-------------|
| **Cathedral** | Hub | Starting point. Lunaire, the Bookseller's Hut nearby, the Great Sealed Door, a Moonfire, and a secret pillar. |
| **Fire** | Elemental | Volcanic caverns. Home of the **Guardian of the Flame** (the fire spirit, bound). |
| **Water** | Elemental | Sunken flooded halls. Home of the **Sovereign of the Abyss** (the water spirit, bound). |
| **Air** | Elemental | Sky islands and storms. Home of the **Lord of Storms** (the air spirit, bound). |
| **Plants** | Elemental | Deep root forests. Home of the **Mother of Roots** (the root spirit, bound). |
| **Ruins** | Secret | Reached through the Cathedral. Contains the **Ancient Codex** — the Briseurs' research text. |
| **Hut** | Secret | The Bookseller's hut. The Archivist NPC, who can read the Codex and explain the lore. |
| **Chaos** | Late-game | Fractured void realm. Home of the **Chosen of Chaos** (penultimate boss). |
| **Corrupt** | True Ending only | The catacombs where the ritual happened. Home of the **God of Chaos** (true final boss). |
| **Dungeon Fire** | Secret Dungeon | Behind the Flame Echo's key. Contains the **Ancient Serpent** and the **Divine Lance**. |
| **Dungeon Water** | Secret Dungeon | Behind the Tidal Echo's key. Contains the **Ancient Golem** and the **Divine Shield**. |
| **Dungeon Air** | Secret Dungeon | Behind the Wind Echo's key. Contains the **Corrupted Dragon** and the **Divine Armor**. |
| **Dungeon Plants** | Secret Dungeon | Behind the Root Echo's key. Contains **Lunaire's true form** and the **Lunar Artifact** (the fifth element, the Accord's center). |

---

## Controls

| Key | Action |
|-----|--------|
| `←` / `A` | Move left |
| `→` / `D` | Move right |
| `↑` / `W` / `Z` | Jump (double jump available) |
| `Shift` | Dash (costs stamina, grants invincibility frames) |
| `Space` / `J` | Attack |
| `↑` + Attack | Upward attack |
| `↓` + Attack | Downward attack |
| `K` | Parry |
| `E` / `F` | Interact (NPCs, portals, items, levers) |
| `R` | Spend mana to heal HP |
| `T` | Spend HP to restore mana |
| `Tab` / `I` | Open inventory |

---

## Combat System

Combat is real-time. Stamina governs attacks, dashes, and parries — run out and you cannot dash or parry, which makes most bosses lethal.

**3-Hit Combo:** Attacks chain into a three-strike combo. Each strike escalates:
- Hit 1: base damage, normal reach
- Hit 2: 120% damage, slightly extended reach
- Hit 3: 170% damage, extended reach + knockback

The combo window lasts ~42 frames. You can queue the next hit while still swinging — the game holds your input and fires it the frame the previous swing clears.

**Directional Attacks:** Holding Up or Down before attacking changes the hitbox shape entirely. Essential for flying bosses and enemies on different platforms.

**Parry:** A brief window that reflects projectiles and staggers enemies. The Divine Shield extends this window by 8 frames. Against Lunaire (true form), a parry in phase 3 freezes her for a full 3 seconds — the only real breathing room in that fight.

**Dash:** Full invincibility during the dash frames. Fixed cooldown — cannot be spammed.

**HP / Mana Exchange:** `R` trades mana for HP. `T` trades HP for mana. This creates a resource loop that forces decisions mid-fight, especially during bosses.

---

## Progression & Items

| Item | Source | Effect |
|------|--------|--------|
| **Fallen Sword** | Starting item | 20 base damage |
| **Pillar Sword** | Hit the Cathedral pillar 15 times | 35 damage |
| **Divine Lance** | Dungeon Fire — Ancient Serpent | 45 damage, long reach, narrow lance hitbox, 3 mana/swing |
| **Divine Shield** | Dungeon Water — Ancient Golem | 15 damage, +8 parry frames |
| **Divine Armor** | Dungeon Air — Corrupted Dragon | +50 max HP, 20% damage reduction always active |
| **Lunar Artifact** | Dungeon Plants — Lunaire true form | Ranged projectile mode. Hold Space to fire moon fragments. |
| **Ancient Codex** | Ruins — Ancient Remains | Lore item. Unlocks the Archivist's full dialogue path. |
| **Guardian Remnants x4** | Drop from each elemental boss | Placed on the Cathedral door to break the seal. |

---

## Bosses

All bosses have pre-fight dialogue, post-death lines that play before the cutscene fires, and individually tuned phase transition thresholds. Phase transitions each have their own damage multiplier — there is no generic system.

| Boss | Zone | HP | Phases | Notes |
|------|------|----|--------|-------|
| Guardian of the Flame | Fire | 1100 | 2 | Phase 2 at 60% HP. Lava pool spawns in phase 2. |
| Sovereign of the Abyss | Water | 1000 | 2 | Phase 2 at 55% HP. Reduced wraith invincibility window. |
| Lord of Storms | Air | 950 | 2 | Flying boss. Phase 2 wind pushes player sideways. |
| Mother of Roots | Plants | 1050 | 2 | Phase 2 at 45% HP. Triple root spikes + arena floor zones. |
| Ancient Serpent | Dungeon Fire | 1600 | 2 | Parrying during its charge stuns it. Drops Divine Lance. |
| Ancient Golem | Dungeon Water | 1400 | 2 | Raises a stone guard that absorbs hits and knocks player back. Blue GUARD indicator when blocking. Drops Divine Shield. |
| Corrupted Dragon | Dungeon Air | 1350 | 3 | Phase 3 at 25% HP — breath becomes continuous, erratic. Drops Divine Armor. |
| Lunaire (True Form) | Dungeon Plants | 1800 | 3 | Hardest optional fight. Lunar shield every 30s. Moonfields slow movement. Phase 3: no knockback, 18-24 frame cooldowns, parry = 3s freeze. Drops Lunar Artifact. |
| Chosen of Chaos | Chaos | 2000 | 3 | Cannot be knocked back at any phase. Phase 3 at 30% HP: 10-22 frame cooldowns — relentless. |
| God of Chaos | Corrupt | 2800 | 4 | True final. Phase 4 at 15% HP: attacks slow down. Every 20s the boss stops entirely for 4 seconds (gold shimmer visual). |

---

## The Two Endings

**Bad Ending:** Defeat the Chosen of Chaos without all 4 divine weapons. The God of Chaos is quieted but not gone. The door is sealed, not closed. The world breathes unevenly without guidance. Lunaire meets you at the steps. The work continues.

**True Ending:** Collect all 4 divine weapons (Lance, Shield, Armor, Lunar Artifact) from the four secret dungeons. After defeating the Chosen, the **Corrupt zone** opens — the catacombs where the ritual happened, the diagram still drawn on the floor. You raise all five artifacts together (including Lunaire's) and close the door from the inside. The God of Chaos returns to the void willingly. The Accord reassembles. Lunaire watches the moon return from the Cathedral steps.

---

## Secrets & Hidden Content

**The Pillar:** An unmarked stone pillar in the Cathedral. Hit it 15 times — a counter appears at the bottom of the screen after the first hit. At 15 it cracks open and drops the Pillar Sword.

**Elemental Echoes:** Each elemental zone contains a special neutral entity (green accent, `isNeutral: true`). It is surrounded by marked enemies (`isNeutralTarget: true`). Kill all the marked enemies without touching the Echo itself — it then gives you a dungeon key for that zone's secret dungeon. The keys are called Flame Echo's Key, Tidal Echo's Key, Wind Echo's Key, and Root Echo's Key. You must have unlocked the Archivist's full dialogue first or the Echo cannot communicate.

**The Ruins and the Codex:** A secret zone reached via a portal in the Cathedral. The Ancient Remains object triggers a cutscene when interacted with — no dialogue box, just the cinematic. The Codex unlocks the Archivist's full research interpretation and the per-page lore reveal as each spirit is freed.

**Lunaire's True Form:** After clearing the Plants dungeon, you fight Lunaire herself. She has been alone there for two years with the Lunar Artifact, unable to trust herself with it. Defeating her is the proof she needed that someone else could carry it. She drops the Lunar Artifact and appears at the Cathedral steps afterward.

**Lunaire's Rescue:** If HP drops below 20 in the Fire zone after Lunaire's stage is at 1 or above, a rescue cutscene triggers and restores 60 HP.

**Moonfires:** Two rest points per elemental zone, one per dungeon. First interaction plays a lore cutscene about the fifth element. Subsequent uses are shorter. Both fully restore HP, Mana, and Stamina — and respawn all enemies in the zone.

---

## Code Architecture

The game is approximately 50 JavaScript ES modules, all handwritten. Zero external dependencies.

---

### Entry Point & Module System

`index.html` contains an animated loading bar driven by a `setInterval` that increments a random progress value to 100%, then uses a single `<script type="module">` tag:

```js
import('./js/main.js');
```

This triggers the browser's native ES module loader. All other files are statically imported, forming a dependency graph the browser resolves. No bundler, no build step. The `image-rendering: pixelated` CSS rule prevents the browser from anti-aliasing the canvas on scale-up, preserving the crisp visual style.

---

### The Game Loop

`js/main.js` drives everything via `requestAnimationFrame`:

```js
function frame(timestamp) {
  const dt = lastTime === 0 ? 1 : Math.min((timestamp - lastTime) / 16.667, 2);
  lastTime = timestamp;
  // update → render
  requestAnimationFrame(frame);
}
```

`dt` is the ratio of elapsed milliseconds to 16.667ms (one frame at 60fps). Clamped to 2 to prevent physics explosions after tab suspension. The update order is strict: physics → combat → enemies → NPCs → boss → cutscenes → render.

---

### Physics Engine

`js/physics.js` handles movement, collision, camera, zone transitions, portal interactions, and HP/mana regeneration.

**Solid platform collision (AABB):** Computes overlap on both axes, resolves along the shallower one — the minimum translation vector approach. Horizontal overlap pushes the player sideways; vertical overlap lands them or bounces them off a ceiling.

**One-way platforms:** Only resolve from above. Uses `P.prevY` (previous frame position) to confirm the player was above the platform last frame before landing them. A velocity-scaled tolerance window prevents tunneling at high fall speeds:

```js
const tolerance = Math.max(4, Math.abs(P.vy) * 0.5 + 4);
if (P.vy >= 0 && P.prevY <= pl.y + tolerance && P.y >= pl.y - 2) { land(); }
```

**Ramp collision:** Ramps are stored as flat rectangles with two extra fields: `_leftY` (surface height at the left edge) and `_rise` (total vertical change across the width). Each frame, the surface height directly under the player is computed by linear interpolation:

```js
const t = Math.max(0, Math.min(1, (P.x - pl.x) / pl.w));
const surfaceY = pl._leftY + t * pl._rise;
```

The player is snapped to `surfaceY` if they were above it last frame and are now at or below it. 60 tiny snaps per second produces a smooth slope.

**Camera:** Exponential smoothing — lerps 10% toward the player per frame, then clamps to zone bounds.

**Zone transitions:** Two-phase screen fade. At peak black the zone and spawn position swap, then the screen fades back in.

---

### Combat System (Code)

`js/combat.js` manages the 3-hit combo, directional hitboxes, stamina, the Lunar Artifact projectile mode, and the pillar secret.

**Combo state machine:** Tracked via `comboStep` (0-2) and `comboTimer` (window countdown). Three steps with distinct multipliers:

```js
const COMBO_STEPS = [
  { dmgMult:1.0, reachMult:1.0,  timer:10, cooldown:18, color:'#e0e8ff' },
  { dmgMult:1.2, reachMult:1.1,  timer:11, cooldown:16, color:'#ffcc44' },
  { dmgMult:1.7, reachMult:1.35, timer:14, cooldown:28, color:'#ff6622', knockback:true },
];
```

**Hit queueing:** If the player attacks while still swinging, `comboQueued = true`. The queued hit fires on the first frame `P.attacking` clears. Inputs are never dropped.

**Directional hitboxes:** Entirely different box shapes per direction (`isUp()`, `isDown()`, or side). Lance hitboxes are narrow thrusts; sword hitboxes are wide arcs. Knockback from the third combo hit is suppressed for bosses with `boss._noKnockback = true` (Chosen of Chaos at all phases, Lunaire at phase 3).

**Lunar Artifact mode:** Equipping it replaces the melee system entirely with a hold-to-fire projectile mode at a fixed cooldown. Projectiles enter the shared `projectiles` array alongside enemy projectiles.

---

### Enemy AI

`js/enemies.js` defines 13 enemy types and procedurally places them on zone platforms at load time (cached per zone, cleared on Moonfire rest).

**FSM:** `patrol → chase → attack → stunned → dead`. Flying enemies (`flies: true`) skip ground physics and bounce off zone walls. Special flags per type:

- `phases` (wraith) — briefly invincible by phasing
- `blocks` (skeleton) — randomly absorbs a hit
- `splits` (fragment) — spawns two grunt enemies on death
- `drains` (corruption) — steals HP from player on hit
- `ranged` (ember) — fires projectiles instead of closing to melee
- `chargeSpeed` (beast) — sprint charge state at 2x speed

**Scaling:** Per-zone difficulty multiplier times a global death penalty multiplier (×2 after first non-boss death, never stacks, never applies to bosses).

**Elemental Echoes:** Each elemental zone has one `isNeutral: true` entity surrounded by `isNeutralTarget: true` enemies. Kill all targets without hitting the Echo and it gives you the zone's dungeon key.

---

### Boss System

`js/bosses.js` implements all 10 bosses with individual AI functions, per-boss phase thresholds, post-death dialogue, arena locking, and special mechanics.

**Triggering:** `checkBossTrigger` runs every frame. When the player crosses a zone-specific X threshold with all non-neutral enemies dead, the boss spawns. Main-zone bosses seal a physical gate behind the player. Dungeon bosses use `State.dungeonBossLockX` — a coordinate clamp that prevents the player from backing out.

**Phase transitions:** Each boss stores its own thresholds and damage multipliers:

```js
// Example: fire boss
p2Threshold: 0.60,  // phase 2 triggers at 60% HP
p2DamageMult: 1.571 // damage jumps from 14 to 22
```

The update loop reads these per-boss values instead of a generic system. This allows the Golem to arrive early and the Mother of Roots to arrive late based on their individual design.

**Post-death dialogue:** On death, `hitBoss` immediately sets `State.dialogue` with the boss's `postDeathLines` array (a `_multiSpeaker` dialogue that shows each line's individual speaker name). The `boss_killed` cutscene is delayed in `main.js` until `State.dialogue` clears.

**Boss still visible during death dialogue:** `drawBoss` checks `const deadButTalking = boss.dead && State.dialogue` and keeps rendering the boss at reduced opacity until the dialogue ends.

**Special mechanics:**
- **Golem blocking:** Cycles a `_blocking` state. Hitting the Golem while it blocks deals zero damage and launches the player backward hard. A visible stone ward raises above the boss with a blue GUARD label.
- **Lunaire lunar shield:** Absorbs one hit every 30 seconds and reflects a weak shard. `boss._shielded` is set true; `hitBoss` intercepts the damage and returns early if shielded.
- **Lunaire moonfields:** Floor zones that slow player movement by ~8% per frame while standing in them. Placed deliberately in phases 1-2, randomly in phase 3.
- **Lunaire no-knockback:** `boss._noKnockback = true` is set in phase 3. `combat.js` checks this before applying knockback velocity.
- **Chosen no-knockback:** Set at all phases from the AI function.
- **God of Chaos open window:** Phase 4 stops all attacks for 4 seconds every 20 seconds. `_openWindowTimer > 0` in the AI returns early; a gold shimmer ring renders during the window.

---

### State Management

Two singleton files own all mutable state.

`js/state.js` — runtime state: the player object `P`, camera `CAM`, and `State` (current zone, title screen, dialogue, boss reference, fade, inventory, cutscene).

`js/gameflags.js` — persistent progression state: boss kills, inventory, zone order, death count, dungeon keys, and so on. Computed getters derive booleans on demand:

```js
get allHeadsPlaced() {
  const h = this.bossHeadsPlaced;
  return h.fire && h.water && h.air && h.plants;
},
get hasTrueEnding() {
  return this.divineCount >= 4;
},
```

No subscriptions, no events. Any module imports `{ FLAGS }` and reads or writes immediately. For a single-player game of this scope, the simplicity outweighs the lack of immutability.

---

### The Rendering Pipeline

`js/render/renderer.js` orchestrates the full render pass each frame:

```
DPR transform reset
  └── World space (ZOOM scale + camera translate)
        ├── drawBackground()      zone sky and atmosphere
        ├── drawParallax()        per-zone animated depth layers
        ├── drawPlatforms()       terrain geometry
        ├── drawPortals()         zone exit markers
        ├── drawBigDoor()         Cathedral sealed door
        ├── drawNPCs()
        ├── drawMoonfires()
        ├── drawEnemies()
        ├── drawBoss()            stays visible during post-death dialogue
        ├── drawHeadDrop()        bobbing skull collectible after boss kill
        ├── drawPlayer()
        ├── drawCombatFX()        slash arcs, projectile sparks
        └── drawPuzzles()         switches, gates, kill counter
  └── Screen space (fixed overlays)
        ├── drawFade()            zone transition black
        ├── drawHUD()             HP/Mana/Stamina bars, minimap, zone banner
        ├── drawBossHUD()         boss HP bar
        ├── drawDialogue()
        ├── drawDeathScreen()     rotating lore quotes on death
        ├── drawInventory()
        └── drawCutscene()        always topmost — cannot be interrupted
```

**HiDPI:** `js/canvas.js` reads `window.devicePixelRatio` and scales the internal canvas resolution. Every frame opens with `ctx.setTransform(DPR, 0, 0, DPR, 0, 0)` to prevent blurry text on Retina displays.

**ZOOM system:** The world is in "world units". The canvas renders at 1.75x. Viewport is ~731 units wide, ~411 tall. Camera translates are applied after the zoom scale — one operation converts world to screen.

**Parallax:** Per-zone animated layers scroll at different fractions of camera speed. Fire has layered volcanic silhouettes and animated lava glow. Air has drifting cloud bands. Plants has swaying trees. All animation uses `Date.now() / 1000` fed into `Math.sin()`.

**Boss rendering:** Every boss has a unique Canvas renderer in `js/render/boss.js` — procedural shapes, `shadowBlur` glow effects, phase-aware visuals. Lunaire's renderer adds moonfield floor zones, a shield ring when `boss._shielded`, and cracked energy lines in phase 3.

---

### Input System

`js/input.js` uses a key-state dictionary:

```js
export const K = {};
window.addEventListener('keydown', e => { K[e.code] = true; });
window.addEventListener('keyup',   e => { K[e.code] = false; });
```

Helper functions like `isAttack()`, `isDash()`, `isJump()` map codes to actions with multiple bindings. A `Prev` object mirrors last-frame state for one-shot detection:

```js
if (isAttack() && !Prev.attack) { /* fires exactly once on keydown */ }
Prev.attack = isAttack();
```

Arrow keys and all gameplay keys call `e.preventDefault()` to prevent the browser from scrolling.

---

### Zone Architecture

Each zone is a plain object in `js/zones/`. Key fields:

- `w`, `h` — world dimensions in units
- `plats` — platform array built from factory helpers in `constants.js`
- `portals` — zone exits with optional `keyRequired` or `bossRequired` locks
- `spawn` — default spawn point
- `switches`, `gates` — optional puzzle data
- `mapPos: { col, row }` — minimap grid position

Factory helpers make zone geometry readable:

```js
export const sol  = (x,y,w,h)    => ({x,y,w,h,solid:true});
export const plat = (x,y,w,h=18) => ({x,y,w,h,solid:false});
export const ramp = (x,leftY,w,rise,thick=22) => ({ _ramp:true, _leftY:leftY, _rise:rise, ... });
export const ch   = (sx,y,n,sp=280,w=190) =>
  Array.from({length:n}, (_,i) => plat(sx+i*sp, y, w));
```

`groundSlabs` generates the main floor with optional holes by sorting pit positions and slicing solid segments between them.

---

### Cutscene Engine

`js/cutscenes.js` implements a phase-based cinematic system. Each cutscene definition has a `drawScene(cs)` function, a `dialogueLines` array, fade and scene durations, and an optional `onComplete` callback.

**Phase state machine:** `fade_in → scene → dialogue → fade_out → done`.

**Chapter-driven visuals:** The `world_intro` cutscene is the most complex. It skips the auto-scene phase and uses `cs._lineIdx` (synced from `_dialogueIndex` in the update loop) to switch visual chapters as the player advances dialogue. Each of the 8 lines has its own animated scene:

- Chapter 0: Five elemental orbs orbiting in harmony
- Chapter 1: The full Accord network, all five connected
- Chapter 2: Hooded Briseur figures gathering in the catacombs
- Chapter 3: The ritual circle drawing itself, energy beams, the void pulse
- Chapter 4: The rift tearing open, the orbs dimming and retreating
- Chapter 5: A white flash — the lights scatter in all directions
- Chapter 6: Near-darkness, drifting elemental sparks, the breathing void
- Chapter 7: Cathedral interior — the player sprite standing before the open door

`cs._chapterT` resets to 0 on each line advance, giving each chapter its own local animation timeline.

**Post-death lines:** Boss death dialogue uses a `_multiSpeaker` field on `State.dialogue` so each line can display its own speaker name independently.

Named cutscene events: `world_intro`, `lunaire_rescue`, `boss_killed` (with `postDeathLines`), `book_found`, `door_open`, `true_path`, `final_bad`, `final_true`.

---

### Puzzle System

`js/puzzles.js` manages switch/gate puzzles in the four secret dungeons. Each dungeon has a `switches` array and a `gates` array.

**Standard mode** (`requireSwitches`): All listed switches active in any order unlocks the gate.

**Sequential mode** (`requiredOrder`): Switches must be activated in exact order. Progress is tracked by counting activated switches in the sequence. Activating a switch out of order resets all progress for that gate and fires a hint message:

```js
function _isBlockedBySequence(z, swId) {
  const progress = order.filter(sid =>
    z.switches.find(s => s.id === sid)?.activated
  ).length;
  const expected = order[progress];
  if (order.includes(swId) && swId !== expected) return gate;
}
```

Gate solidity is synced to the corresponding `_gateId` platform's `solid` field every frame. No `_bossGate` exclusion — all gates including the final dungeon gate respond to the puzzle system.

---

### Moonfire (Rest Points)

`js/moonfire.js` implements bonfire-style rest points. Each zone has 1-2 Moonfires at fixed positions. Interacting:

1. First time: triggers a lore dialogue about the fifth element (moonlight reaching where other elements cannot)
2. Subsequent times: shorter "the Chaos does not stay quiet" confirmation
3. Both: fully restore HP, Mana, Stamina — and respawn all enemies in the zone

The respawn is immediate: `zoneEnemyCache.delete(zoneId)` forces re-generation on the next `getZoneEnemies()` call. The tension between healing and enemy restoration is the core exploration risk-reward.

---

### The Flag System

`js/gameflags.js` is a flat singleton imported by nearly every module. Key design decisions:

`Set` for dungeon keys and visited zones — O(1) membership checks. Computed `get` properties for derived state that can never go stale:

```js
get allHeadsPlaced() {
  const h = this.bossHeadsPlaced;
  return h.fire && h.water && h.air && h.plants;
},
get hasTrueEnding() {
  return this.divineCount >= 4;
},
get enemyStatMultiplier() {
  return this.deathPenaltyActive ? 2.0 : 1.0;
},
```

`deathPenaltyActive` is set true on first non-boss death and never reverts. Bosses are not affected — they have fixed stats.

---

## Technology Choices

**Vanilla JS, no engine:** Every system — physics solver, renderer, AI, cutscene engine — is explicitly implemented. Using Phaser or Unity WebGL would hide this complexity. The codebase is readable start to finish.

**Canvas 2D, not WebGL:** At 1280x720 with procedural pixel art, the 2D context is sufficient and far simpler. No shaders, no vertex buffers. `ctx.fillRect`, `ctx.arc`, and `ctx.shadowBlur` build every visual in the game.

**Native ES Modules, no bundler:** Each module declares its public interface explicitly. The dependency graph is visible and readable. Requires a local HTTP server (`npx serve`) — `file://` origins block module imports.

**`requestAnimationFrame` with delta time:** Synchronized to the display refresh rate, pauses when the tab is backgrounded, frame-rate independent via `elapsed / 16.667`. Runs identically at 60Hz and 144Hz.

**Flat singletons for state:** `FLAGS`, `State`, `P`. Any module imports and reads/writes immediately. Computed getters provide derived state without subscriptions. The tradeoff — no immutability — is acceptable for a single-player game of this scope.
