# ⚔️ Elemental Chaos

> *"Before your world was named, four gods held it together. Then, in a single night without a name — they fell."*

**Elemental Chaos** is a browser-based 2D action-platformer built entirely with vanilla JavaScript and the HTML5 Canvas API — no frameworks, no game engines, no external dependencies. It features a rich lore-driven world, a multi-zone metroidvania map, a deep real-time combat system, hand-crafted parallax environments, a cutscene engine, multi-phase boss battles, and two distinct endings depending on how thoroughly you play.

---

## Table of Contents

1. [How to Play](#how-to-play)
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

## How to Play

The game uses ES Modules (`type="module"`), which most browsers support using a served over HTTP. A loading bar animates on entry, then the title screen appears. Press any key to begin.

---

## Game Overview & Lore

The world has been destroyed. Four elemental gods — **the God of Flame, the God of the Deep, the Lord of Storms, and the Mother of Roots** — once kept the Chaos at bay. In a single nameless night, all four fell. The Chaos consumed their realms. One Cathedral survives, for reasons unknown.

You wake inside it.

Your goal: traverse four elemental zones, defeat the guardian of each, collect their severed heads, and place them on the **Great Sealed Door** inside the Cathedral. What lies beyond the door depends on how far you're willing to go.

---

## World Map & Zones

The world is divided into 13 interconnected zones. The minimap in the top-right corner shows the 5 main zones (Cathedral + 4 elemental). Hidden zones do not appear on the minimap.

| Zone | Type | Description |
|------|------|-------------|
| **Cathedral** | Hub | Starting point. Contains Lunaire the NPC, the Great Sealed Door, Moonfire rest point, and a secret pillar. |
| **Fire** | Elemental | Volcanic caverns with lava glows and molten platforms. Home of the **Guardian of the Flame**. |
| **Water** | Elemental | Sunken flooded halls. Home of the **Sovereign of the Abyss**. |
| **Air** | Elemental | Sky islands and storm clouds. Home of the **Lord of Storms**. |
| **Plants** | Elemental | Deep root forests and overgrown ruins. Home of the **Mother of Roots**. |
| **Ruins** | Secret | Accessible from the Cathedral. Decrepit outer district with zombie enemies and a hidden book. |
| **Hut** | Secret | A bookseller's hut. Contains the Librarian NPC who translates the Ancient Codex. |
| **Chaos** | Late-game | Fractured void-like realm. Home of the **Chosen of Chaos** (penultimate boss). |
| **Corrupt** | True Ending Only | The void behind reality. Home of the **God of Chaos** (true final boss). |
| **Dungeon Fire** | Secret Dungeon | Hidden behind a dungeon key. Contains the **Ancient Serpent** and the **Divine Lance**. |
| **Dungeon Water** | Secret Dungeon | Contains the **Ancient Golem** and the **Divine Shield**. |
| **Dungeon Air** | Secret Dungeon | Contains the **Corrupted Dragon** and the **Divine Armor**. |
| **Dungeon Plants** | Secret Dungeon | Contains a **true form of Lunaire** and the **Lunar Artifact**. |

---

## Controls

| Key | Action |
|-----|--------|
| `←` / `A` | Move left |
| `→` / `D` | Move right |
| `↑` / `W` / `Z` | Jump (up to 2 times — double jump) |
| `Shift` | Dash (costs stamina, grants invincibility frames) |
| `Space` / `J` | Attack |
| `↑` + Attack | Upward attack |
| `↓` + Attack | Downward attack |
| `K` | Parry |
| `E` / `F` | Interact (talk to NPCs, activate portals, pick up items) |
| `R` | Heal HP (costs mana) |
| `T` | Regenerate Mana (costs HP) |
| `Tab` / `I` | Open inventory |
| `Enter` / `E` | Confirm in inventory / advance dialogue |

---

## Combat System

Combat is real-time and deeply layered:

**3-Hit Combo System:** Attacks chain into a three-strike combo. Each strike is stronger than the last:
- Hit 1: base damage, normal reach
- Hit 2: 120% damage, slightly extended reach
- Hit 3: 170% damage, extended reach + **knockback** — launches enemies backward

The combo window closes after ~42 frames of inactivity. You can queue the next hit while the previous swing is still animating by pressing Attack during active frames.

**Directional Attacks:** Holding Up or Down before attacking changes the hitbox shape and position entirely. This is especially important for fighting flying bosses (Lord of Storms) or enemies on different vertical planes.

**Parry:** Pressing K activates a brief parry window. A successful parry reflects projectiles and staggers enemies. The **Divine Shield** extends this window by 8 frames.

**Dash:** Dashes grant full invincibility during their duration. They cost stamina. Back-to-back dashes aren't possible — there's a cooldown.

**Stamina:** Governs attacks, parries, and dashes. Regenerates automatically after a short delay. Running out means slower, weaker attacks.

**HP ↔ Mana Exchange:** `R` spends mana to heal HP. `T` spends HP to restore mana. This creates a living, risky resource loop during fights.

---

## Progression & Items

Items are stored in a persistent inventory accessible via `Tab`. Weapons can be equipped/unequipped. Armour effects are always-on once collected.

| Item | Source | Effect |
|------|--------|--------|
| **Fallen Sword** | Starting item | 20 base damage. The default blade. |
| **Pillar Sword** | Hit the Cathedral pillar 15 times | 35 damage. Hidden easter egg weapon. |
| **Divine Lance** | Dungeon Fire — Ancient Serpent | 45 damage, extended reach, lance-shaped hitbox, 3 mana per swing. |
| **Divine Shield** | Dungeon Water — Ancient Golem | 15 damage, +8 parry frames, 50% damage absorption on parry. |
| **Divine Armor** | Dungeon Air — Corrupted Dragon | +50 max HP, 20% damage reduction at all times. |
| **Lunar Artifact** | Dungeon Plants — True Lunaire | Ranged projectile weapon. Hold Space to rapid-fire moonlight shards. |
| **Ancient Codex** | Found in the Ruins | Lore item. Unlocks the Librarian's dialogue path. |
| **Boss Heads × 4** | Drop from elemental bosses | Placed on the Cathedral door to break the seal. |

---

## Bosses

Every zone boss has a **pre-fight dialogue**, **multi-phase transitions**, and unique AI patterns. All main bosses drop a severed head item and trigger a post-kill cutscene.

| Boss | Zone | HP | Phases | Notes |
|------|------|----|--------|-------|
| Guardian of the Flame | Fire | 1000 | 2 | Fires projectiles, charges, phase 2 adds flame bursts |
| Sovereign of the Abyss | Water | 1100 | 2 | Wraith phasing, ranged water blasts |
| Lord of Storms | Air | 1050 | 2 | Flying boss — requires upward attacks |
| Mother of Roots | Plants | 1200 | 2 | Heaviest HP, summons vine tendrils |
| Ancient Serpent | Dungeon Fire | 1400 | 2 | Drops Divine Lance |
| Ancient Golem | Dungeon Water | 1700 | 2 | Drops Divine Shield |
| Corrupted Dragon | Dungeon Air | 1500 | 3 | Flying, drops Divine Armor |
| Lunaire (True Form) | Dungeon Plants | Secret | 2 | Drops Lunar Artifact |
| Chosen of Chaos | Chaos | 1800 | 3 | Penultimate boss. Reacts to whether you carry all 4 divine weapons |
| God of Chaos | Corrupt | 3200 | 4 | True final boss. Only accessible with all 4 divine weapons |

---

## The Two Endings

**Bad Ending:** Defeat the Chosen of Chaos without all 4 divine weapons. The Chaos is suppressed — but not destroyed. The world endures in ruin.

**True Ending:** Collect all 4 divine weapons (Lance, Shield, Armor, Lunar Artifact) by defeating the 4 secret dungeon bosses. The Chosen of Chaos acknowledges your arsenal. After defeating them, the **Corrupt zone** becomes accessible, leading to the God of Chaos — the true final boss at 3200 HP across 4 phases. Defeating it restores balance to the world and unlocks the true ending cutscene.

---

## Secrets & Hidden Content

- **The Pillar:** In the Cathedral, there is an unremarkable stone pillar. Hit it 15 times with any weapon and it cracks open, revealing the **Pillar Sword**.
- **Neutral Spirits:** Each elemental zone contains a special neutral-type enemy (green accent). If you *spare* it (kill all its marked target enemies without harming the neutral itself), it gives you a **Dungeon Key** to that zone's secret dungeon.
- **The Ruins & the Book:** Accessible via a hidden portal. The Ancient Codex found here unlocks extended Librarian dialogue.
- **Lunaire's True Form:** Defeating the secret dungeon in the Plants zone triggers a hidden boss fight against Lunaire herself. She drops the Lunar Artifact and is central to the true ending.
- **Lunaire's Rescue:** If your HP drops below 20 in the Fire zone after meeting Lunaire in the Cathedral, a special rescue cutscene triggers automatically.
- **The Hut:** A small hidden zone containing the Librarian NPC, who translates the Ancient Codex and provides lore about the world's history.
- **Moonfires:** Two rest points per elemental zone (one per dungeon). Lighting a Moonfire fully heals you — but respawns all enemies in the zone.

---

## Code Architecture

The game is written as approximately 40 JavaScript ES modules loaded via `import`/`export`. There is zero external dependency. Every system — physics, rendering, AI, sound-less cutscenes — is handwritten.

---

### Entry Point & Module System

**`index.html`** is the only HTML file. It contains an animated loading bar (pure CSS + a `setInterval` loop that increments a progress value randomly until 100%), then uses a single `<script type="module">` tag to boot the game:

```js
import('./js/main.js');
```

This triggers the browser's native ES module loader. All other files are imported via static `import` statements, creating a dependency graph that the browser resolves. This approach requires no bundler (no Webpack, no Vite) — it works natively in any modern browser.

The `canvas.css` rule `image-rendering: pixelated` is critical: it tells the browser not to anti-alias when scaling up the canvas, preserving the crisp pixel aesthetic.

---

### The Game Loop

**`js/main.js`** is the orchestrator. It uses `requestAnimationFrame` — the browser's native frame scheduler — to drive the game loop at the screen's refresh rate:

```js
function frame(timestamp) {
  const dt = lastTime === 0 ? 1 : Math.min((timestamp - lastTime) / 16.667, 2);
  lastTime = timestamp;
  // update...
  // render...
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
```

The `dt` (delta time) value is computed as the ratio of elapsed milliseconds to a target frame time of `16.667ms` (60 FPS). It is clamped to a maximum of `2` to prevent the physics simulation from exploding after a tab suspension or battery throttle. This means the game runs correctly at both 60Hz and 120Hz, and doesn't break when the tab loses focus.

The loop calls update systems in strict order — physics → combat → enemies → NPCs → boss → cutscenes — before delegating to the render pipeline.

---

### Physics Engine

**`js/physics.js`** handles movement, collision detection & resolution, camera, zone transitions, portal interactions, and stat regeneration.

**AABB Collision (Solid Platforms):**
The `resolveAABB` function computes the overlap between the player's bounding box and a solid platform. It calculates penetration depth on both axes and resolves along the *shallower* axis — the minimum translation vector (MTV) approach:

```js
function resolveAABB(pl) {
  const ox = (hw + pl.w/2) - Math.abs(pcx - plcx);
  const oy = (hh + pl.h/2) - Math.abs(pcy - plcy);
  if (ox <= 0 || oy <= 0) return;
  if (ox < oy) { /* push horizontally */ }
  else         { /* push vertically, set onGround */ }
}
```

**One-Way Platforms:**
`resolveOneWay` only resolves collision from above. It uses `P.prevY` (the player's Y position from the previous frame) to check whether the player was above the platform last frame. This prevents "snapping" through platforms when jumping up into them. A velocity-scaled tolerance window prevents tunneling at high fall speeds:

```js
const tolerance = Math.max(4, Math.abs(P.vy) * 0.5 + 4);
if (P.vy >= 0 && P.prevY <= pl.y + tolerance && P.y >= pl.y - 2) { land(); }
```

**Ramp / Slope Collision:**
`resolveRamp` computes the surface Y at the player's current X using linear interpolation across the ramp's width (`_leftY + t * _rise`). The player lands on a dynamically computed surface height rather than a flat box. Dashing uses a larger tolerance to prevent clipping through steep ramps at speed.

**Camera:**
The camera uses exponential smoothing — it lerps toward the player's position by 10% each frame:

```js
CAM.x += (P.x - VW/2 - CAM.x) * 0.10;
CAM.y += ((P.y - P.h/2) - VH/2 - CAM.y) * 0.10;
```

This creates the characteristic "lagging camera" feel of classic platformers without jarring snapping. The camera is clamped to the zone bounds so it never shows outside the world.

**Zone Transitions:**
Transitions use a two-phase fade: `fadeDir = 1` darkens the screen to black (`fade` → 1), then at peak blackness the zone/position are swapped, and `fadeDir = -1` fades back in. This prevents any visual pop during teleportation.

---

### Combat System (Code)

**`js/combat.js`** is one of the most architecturally interesting files. It manages the 3-hit combo, directional hitboxes, the lunar projectile weapon, and stamina.

**The Combo State Machine:**
A combo is tracked via `comboStep` (0–2) and a `comboTimer` (combo window countdown). When `comboTimer` expires without a new input, `comboStep` resets to 0. The three steps have distinct parameters:

```js
const COMBO_STEPS = [
  { dmgMult:1.0, reachMult:1.0,  timer:10, cooldown:18, color:'#e0e8ff' },
  { dmgMult:1.2, reachMult:1.1,  timer:11, cooldown:16, color:'#ffcc44' },
  { dmgMult:1.7, reachMult:1.35, timer:14, cooldown:28, color:'#ff6622', knockback:true },
];
```

**Hit Queueing:**
If the player presses Attack while still swinging, `comboQueued` is set to `true`. On the very next frame where `P.attacking` clears, the queued hit fires automatically. This makes combat feel responsive — the game *listens* to your inputs even when it can't act on them immediately.

**Directional Hitboxes:**
The hit detection box changes shape entirely based on the attack direction (`isUp()`, `isDown()`, or side). For the Divine Lance, the hitboxes are narrow thrusts; for the base sword, they are wide arcs. Example for the upward lance thrust:

```js
if (P.attackDir === 'up' && isLance) {
  hw = P.w * 1.1;
  hh = reach * 1.0;
  hx = P.x + P.facing * P.w * 0.2 - hw/2;
  hy = P.y - P.h - hh;
}
```

All hitbox vs. enemy collision is simple AABB overlap tested in a single pass over the enemy array, using a `Set` to prevent double-hits.

**The Lunar Artifact:**
When the Lunar Artifact is equipped, the combat system switches entirely to a projectile mode. Holding Space fires lunar fragments at a fixed cooldown. These are pushed into a `projectiles` array (shared with the enemies module for enemy projectiles), processed each frame, and rendered separately.

---

### Enemy AI

**`js/enemies.js`** defines 13 enemy types and a procedural spawning system that places enemies on platforms based on zone geometry.

**AI State Machine:**
Each enemy runs a simple FSM with states: `patrol`, `chase`, `attack`, `stunned`, `dead`, and the special `neutral_idle`. Transitions:
- `patrol` → `chase` when player enters `aggroRange`
- `chase` → `attack` when player enters `attackRange`
- any → `stunned` when hit (brief stun timer)
- any → `dead` when HP reaches 0

**Special Enemy Behaviours:**
- `flies: true` — skips ground physics, navigates directly toward the player in 2D space, bounces off zone walls
- `phases: true` (wraith) — becomes briefly invincible by phasing out of reality, then phasing back in
- `blocks: true` (skeleton) — randomly activates a block state that absorbs a percentage of incoming damage
- `splits: true` (fragment) — on death, spawns two smaller `grunt` enemies via `_spawnFragments`
- `drains: true` (corruption) — on successful hit, transfers HP from the player to itself
- `ranged: true` (ember) — fires a projectile instead of closing to melee range
- `chargeSpeed` (beast) — can enter a charge state, sprinting at 2× speed toward the player

**Difficulty Scaling:**
Enemy stats are multiplied by two factors: a per-zone difficulty multiplier (`ZONE_DIFFICULTY`) and a global `enemyStatMultiplier` that doubles (×2) after the player's first non-boss death. This death penalty never stacks — it is a binary modifier that kicks in once and stays.

**The Neutral Spirit:**
Each elemental zone contains one `neutral` enemy flagged as `isNeutral: true`. It comes with a group of `isNeutralTarget: true` enemies. The neutral itself never aggros unless attacked. If the player kills all its target enemies without touching the neutral, a callback via `notifyKillNearNeutral` rewards the player with a dungeon key.

---

### Boss System

**`js/bosses.js`** implements all 10 bosses with individual phase transitions, arena locking, projectile patterns, and death sequences.

**Boss Triggering:**
`checkBossTrigger` runs each frame. When the player crosses a zone-specific X threshold (e.g., x > 7000 in the Fire zone), the boss is instantiated from its definition in `BOSS_DEFS`. The arena is locked: a `_bossGate` solid platform seals behind the player, and `State.dungeonBossLockX` clamps the player's X so they physically cannot back out through walls.

**Phase Transitions:**
Each boss has `phase` and `maxPhase` fields. When HP drops below 50% (or 33% for 3-phase bosses), the phase increments, a phase-transition line of dialogue fires, and the boss AI pattern escalates. Phase 2+ bosses gain increased aggression, additional attack patterns, and movement speed.

**Boss AI Patterns (examples):**
- **Fire Boss:** Melee charges, ground-slam shockwaves, phase 2 adds aerial fire bolts in spread patterns
- **Air Boss:** Flies freely around the arena, dive-bombs, shoots wind blasts; upward attacks are required to deal damage consistently
- **Water Boss:** Phases in and out (wraith mechanic), summons water projectiles from off-screen positions
- **God of Chaos (true final):** 4 phases, 3200 HP, adapts attack patterns every phase; its pre-fight dialogue changes based on whether you acknowledge what hope feels like

**Death & Head Drop:**
On death, `State.pendingHeadDrop` is set with the boss's associated item ID and position. On the next frame, this is moved to `State.headDrops[zoneId]`, where it persists as a world-space collectible (a bobbing skull emoji with a glowing halo) until the player walks over it and presses `E`.

---

### State Management

The game uses a simple **module-level singleton** pattern rather than a class hierarchy or reactive framework. Two files own all mutable state:

**`js/state.js`** holds runtime state — the player object `P`, the camera `CAM`, and the `State` object (current zone, title screen phase, dialogue, boss reference, fade state, inventory visibility, cutscene).

**`js/gameflags.js`** holds persistent progression state — which bosses are dead, which items are collected, which zones are cleared, death count, dungeon keys, and so on. It uses computed `get` properties for derived booleans:

```js
get allHeadsPlaced() {
  const h = this.bossHeadsPlaced;
  return h.fire && h.water && h.air && h.plants;
},
get hasTrueEnding() {
  return this.divineCount >= 4;
},
```

This means condition checks throughout the codebase (`FLAGS.allHeadsPlaced`, `FLAGS.hasTrueEnding`) are always up-to-date without any subscription or event system. The pattern trades scalability for simplicity — and for a game this size, it's the right trade.

---

### The Rendering Pipeline

**`js/render/renderer.js`** is the render root. `drawFrame` is called once per animation frame and orchestrates the entire render pipeline in strict layer order:

```
DPR transform reset
  └── World space (scaled + camera-translated)
        ├── drawBackground()     — solid sky fill
        ├── drawParallax()       — animated depth layers
        ├── drawPlatforms()      — terrain
        ├── drawPortals()        — zone entrances
        ├── drawBigDoor()        — Cathedral seal
        ├── drawNPCs()
        ├── drawMoonfires()
        ├── drawEnemies()
        ├── drawBoss()
        ├── drawHeadDrop()       — skull collectibles
        ├── drawPlayer()
        ├── drawCombatFX()       — slash arcs, hit sparks
        └── drawPuzzles()
  └── Screen space (fixed overlay)
        ├── drawFade()           — zone transition black
        ├── drawHUD()            — HP/Mana/Stamina bars, minimap
        ├── drawBossHUD()        — boss HP bar
        ├── drawDialogue()
        ├── drawDeathScreen()
        ├── drawInventory()
        └── drawCutscene()       — always topmost
```

**Canvas Setup & HiDPI:**
`js/canvas.js` reads `window.devicePixelRatio` and scales the canvas's internal resolution accordingly:

```js
canvas.width  = CW * DPR;
canvas.height = CH * DPR;
canvas.style.width  = CW + 'px';  // CSS size stays logical
```

Then every render frame opens with `ctx.setTransform(DPR, 0, 0, DPR, 0, 0)` to bake the DPR into the transform stack. This is what prevents blurry text and shapes on Retina/4K displays — a common pitfall in Canvas-based games.

**The ZOOM System:**
The game world is defined in "world units" (pixels at 1:1 scale). The canvas renders at `ZOOM = 1.75×` magnification. The viewport size in world units is thus `CW / ZOOM ≈ 731` units wide and `CH / ZOOM ≈ 411` units tall. The camera subtracts `CAM.x, CAM.y` via `ctx.translate(-CAM.x, -CAM.y)` after applying the zoom, making the whole world → screen coordinate transform a one-liner.

**Parallax System:**
`js/render/parallax.js` draws per-zone depth layers using different horizontal scroll speeds proportional to camera movement. Far layers scroll at ~20% of camera speed; near layers at ~60%. Each zone has a fully custom parallax implementation with procedural elements — volcanic silhouettes and animated lava glow pulses for Fire, drifting cloud bands for Air, swaying tree silhouettes for Plants, and so on. All animation uses `Date.now() / 1000` as a time parameter passed into `Math.sin()` for smooth oscillation.

**Boss Rendering:**
Every boss has a unique hand-drawn Canvas renderer in `js/render/boss.js`. Each is constructed from `ctx.fillRect`, `ctx.beginPath`/`ctx.arc`/`ctx.fill` primitives with `ctx.shadowBlur` glow effects and animated using the `t` (time) parameter. For example, the Fire Boss has an animated lava pool drawn beneath it, a pulsating fire crown, and phase-2 cracks across its armour rendered with jagged `lineTo` paths.

---

### Input System

**`js/input.js`** uses a simple key-down/up dictionary:

```js
export const K = {};
window.addEventListener('keydown', e => { K[e.code] = true; });
window.addEventListener('keyup',   e => { K[e.code] = false; });
```

Abstraction helpers like `isJump()`, `isAttack()`, `isDash()` map the raw codes to actions and support multiple bindings (e.g., `isJump` accepts `ArrowUp`, `KeyW`, or `KeyZ`). A `Prev` object mirrors the previous frame's action states. The one-shot detection pattern used throughout the game is:

```js
if (isAttack() && !Prev.attack) { /* fire once on keydown */ }
Prev.attack = isAttack();
```

This prevents held keys from repeatedly triggering single-trigger actions. Arrow keys and gameplay keys have `e.preventDefault()` called on them to stop the browser from scrolling the page.

---

### Zone Architecture

Each zone is a plain JavaScript object defined in its own file under `js/zones/`. A zone contains:

- `w`, `h` — world dimensions in units
- `plats` — array of platform/wall objects, built from factory helpers in `constants.js`
- `portals` — array of portal rectangles with `to`, `tx`, `ty` (destination zone + spawn coordinates), plus optional `keyRequired` or `bossRequired` locks
- `spawn` — default spawn position
- `name`, `lore`, `icon`, `acc` — display metadata
- `mapPos: { col, row }` — position on the minimap grid
- Optional: `switches`, `gates` (puzzle data), `bigDoor`, `pillar`

The `constants.js` helper functions make zone geometry declarative and readable:

```js
export const sol  = (x,y,w,h)    => ({x,y,w,h,solid:true});
export const plat = (x,y,w,h=18) => ({x,y,w,h,solid:false});
export const ramp = (x, leftY, w, rise, thick=22) => ({ _ramp:true, _leftY:leftY, _rise:rise, ... });
export const ch   = (sx,y,n,sp=280,w=190) =>       // generates n evenly-spaced platforms
  Array.from({length:n}, (_,i) => plat(sx+i*sp, y, w));
```

`groundSlabs` generates the main ground layer with optional holes (used for pits, traps, and underground access shafts) by sorting the holes array and slicing the ground into solid segments around them.

---

### Cutscene Engine

**`js/cutscenes.js`** implements a self-contained cinematic system for named story events. Each cutscene has:

- A **background color** and **accent color**
- A **drawScene(cs)** function — called each frame during the `'scene'` phase, animating custom graphics (star fields, cathedral silhouettes, etc.) using `Date.now()`-based time
- An array of **dialogue lines** with `speaker` labels, advanced by pressing `E`/`Space`
- A phase state machine: `fade_in → scene → dialogue → fade_out → done`

Cutscenes are triggered via `triggerCutscene(type, data)` which sets `State.cutscene`. The `updateCutscene(dt)` function advances the phase timer each frame, advancing lines on input and clearing `State.cutscene` on completion. Crucially, **cutscene rendering runs after all other draws** in the pipeline — including above the death screen — so they cannot be interrupted.

Defined cutscene events:
- `world_intro` — first launch, animated cathedral silhouette with narrator text
- `lunaire_rescue` — triggered at low HP in the Fire zone
- `boss_killed` — fires after each of the 4 elemental boss deaths
- `book_found` — after collecting the Ancient Codex
- `door_open` — when all 4 heads are placed on the Cathedral door
- `final_cutscene` — bad or true ending, selected by `State.pendingFinalCutscene`

---

### Puzzle System

**`js/puzzles.js`** manages lever/gate puzzles found in the secret dungeons. A zone can define a `switches` array and a `gates` array. Gates have two modes:

**Standard mode** (`requireSwitches`): All listed switch IDs must be activated in any order. When the last required switch is flipped, the gate opens.

**Sequential mode** (`requiredOrder`): Switches must be activated in an exact sequence. The system tracks progress through the sequence by counting how many of the ordered switches are currently activated. If the player activates a switch that is *in* the sequence but is *not* the next expected one, the entire sequence resets and a dialogue hint fires:

```js
function _isBlockedBySequence(z, swId) {
  const progress = order.filter(sid => z.switches.find(s => s.id === sid)?.activated).length;
  const expected = order[progress];
  if (order.includes(swId) && swId !== expected) return gate; // wrong order
}
```

Gate state is synced to the corresponding `_gateId` platform's `solid` property each frame, making a gate opening immediately physically traversable.

---

### Moonfire (Rest Points)

**`js/moonfire.js`** implements the game's rest-point mechanic, inspired by Dark Souls bonfires. Moonfires are fixed-position objects per zone. Interacting with a lit (or unlit) Moonfire:

1. Fully restores HP, Mana, and Stamina
2. Marks the Moonfire as permanently lit (persisted in `FLAGS.bonfires`)
3. **Respawns all enemies in the current zone** by deleting the zone's enemy cache entry, forcing re-generation on the next `getZoneEnemies()` call

The tension between "I need to heal" and "all enemies come back" is the core risk-reward loop of exploration.

---

### The Flag System

**`js/gameflags.js`** is a flat singleton object that tracks every meaningful game event. It is imported by nearly every module and is the single source of truth for progression. Key design decisions:

- **`Set` for visited zones and dungeon keys** — O(1) membership checks via `has()`
- **Computed getters** — `allHeadsPlaced`, `hasTrueEnding`, `enemyStatMultiplier` are derived live from underlying data, so there's never a risk of a cached boolean being stale
- **`_cutscene*` flags** — prefixed with underscore to signal they are one-shot internal markers, not game state
- **`deathPenaltyActive`** — a boolean that is set to `true` on first non-boss death and never reverts, ensuring the player permanently faces ×2 enemy stats as a consequence of dying carelessly

---

## Technology Choices

**Why vanilla JavaScript with no framework or engine?**
The game demonstrates that a full-featured action-platformer is achievable with the browser's built-in capabilities. Using Phaser, Unity WebGL, or similar would have hidden the complexity of the systems described above. Every system here — the physics solver, the renderer, the AI state machine, the cutscene engine — is explicitly implemented and visible in the source code.

**Why HTML5 Canvas 2D (not WebGL)?**
WebGL offers GPU-accelerated rendering and is necessary for 3D or large sprite counts. For a 2D game at 1280×720 rendering procedural pixel art with Canvas primitives, the 2D context is more than sufficient and dramatically simpler to work with. There are no shaders to maintain, no vertex buffers to bind. `ctx.fillRect`, `ctx.arc`, and `ctx.shadowBlur` are expressive enough to build every visual in the game.

**Why ES Modules (native browser imports)?**
Native ES Modules provide code splitting and encapsulation without a bundler. Each module explicitly declares its public interface via `export` and its dependencies via `import`. This makes the dependency graph readable and prevents accidental global state pollution. The downside (no support for `file://` origins without a flag) is minor for a project intended to run via a local server or web host.

**Why `requestAnimationFrame` with delta time?**
`setInterval` at a fixed rate will drift and jitter. `requestAnimationFrame` is synchronized to the display's refresh rate and pauses automatically when the tab is backgrounded, preventing physics from running ahead while invisible. The delta-time normalization (`elapsed / 16.667`) makes all game logic frame-rate independent — the game feels identical at 60Hz and 144Hz.

**Why a flat singleton for state (`FLAGS`, `State`, `P`)?**
For a single-player game of this scope, a reactive architecture (Redux, signals, etc.) would add ceremony without benefit. The singleton pattern means any module can import `{ FLAGS }` and immediately read or write progression state. The computed getters on `FLAGS` provide the "derived state" benefits of more complex patterns without their complexity. The tradeoff — no immutability, no time-travel debugging — is acceptable here.
