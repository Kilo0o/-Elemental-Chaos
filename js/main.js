// main.js - game init and main loop

import './canvas.js';
import './input.js';

import { P, CAM, State }                  from './state.js';
import { ZONES }                           from './zones/zones.js';
import { update }                          from './physics.js';
import { updateCombat }                    from './combat.js';
import { updateEnemies, getZoneEnemies }   from './enemies.js';
import { updateNPCs, getZoneNPCs }         from './npcs.js';
import { updateBoss, checkBossTrigger }    from './bosses.js';
import { updateDeathScreen }               from './render/deathscreen.js';
import { updateDialogue }                  from './render/dialogue.js';
import { drawFrame }                       from './render/renderer.js';
import { updateTitleScreen }               from './render/titlescreen.js';
import { FLAGS }                           from './gameflags.js';
import { updateInventory }                 from './render/inventory.js';
import { isInventory, isInteract, Prev }   from './input.js';
import { VW, VH }                          from './canvas.js';
import { updateMoonfires }                 from './moonfire.js';
import { pickupItem }                      from './items.js';
import {
  updateCutscene,
  triggerWorldIntro,
  triggerLunaireRescue,
  triggerBossKilled, triggerBookFound, triggerDoorOpen,
  triggerFinalCutscene,
} from './cutscenes.js';

// ── Init ──────────────────────────────────────────────────────────────────────
function init() {
  const z = ZONES[State.currentZoneId];
  P.x = z.spawn.x; P.y = z.spawn.y;
  P.prevX = P.x; P.prevY = P.y;
  CAM.x = Math.max(0, Math.min(z.w - VW, P.x - VW/2));
  CAM.y = Math.max(0, Math.min(z.h - VH, (P.y - 22) - VH/2));
}

// ── Game loop ─────────────────────────────────────────────────────────────────
let lastTime = 0;

function frame(timestamp) {
  const dt = lastTime === 0 ? 1 : Math.min((timestamp - lastTime) / 16.667, 2);
  lastTime = timestamp;

  const zoneId  = State.currentZoneId;
  const enemies = getZoneEnemies(zoneId);
  const npcs    = getZoneNPCs(zoneId);
  const z       = ZONES[zoneId];

  // ── Title screen update ─────────────────────────────────────────────────────
  updateTitleScreen(dt);

  // ── Game update (blocked while title showing) ───────────────────────────────
  if (!State.titleScreen) {
    const prevInteract = Prev.interact; // snapshot BEFORE update() overwrites it
    if (!State.cutscene) update(dt);

    if (!P.dead && !State.showDeathScreen && !State.showEnding) {


      // Inventory toggle
      if (isInventory() && !Prev.inventory && !State.dialogue && !State.showDeathScreen && !State.cutscene) {
        State.inventoryOpen = !State.inventoryOpen;
        State.inventorySelected = Math.min(State.inventorySelected, Math.max(0, FLAGS.inventory.length - 1));
      }
      Prev.inventory = isInventory();

      if (State.inventoryOpen) {
        updateInventory();
      } else if (!State.cutscene) {
        updateCombat(enemies, dt);
        updateEnemies(enemies, z.plats, dt);
        updateNPCs(npcs, enemies, dt);
        updateMoonfires(zoneId, enemies);
      }

      if (!State.cutscene) updateDialogue();

      if (!State.dialogue && !State.cutscene) {
        State.boss = checkBossTrigger(zoneId, State.boss, enemies);
        State.boss = updateBoss(State.boss, z.plats, dt);
      }

      // ── Handle boss head drop (place on ground after kill) ───────────────
      if (State.pendingHeadDrop) {
        State.headDrops[zoneId] = { ...State.pendingHeadDrop, collected: false };
        State.pendingHeadDrop = null;
      }

      // ── Boss head pickup interaction ──────────────────────────────────────
      const headDrop = State.headDrops[zoneId];
      if (headDrop && !headDrop.collected && !State.cutscene) {
        const hdx = Math.abs(P.x - headDrop.x);
        const hdy = Math.abs(P.y - headDrop.y);
        if (hdx < 60 && hdy < 80) {
          // Show interact prompt (handled in renderer), pickup on E
          if (isInteract() && !prevInteract) {
            headDrop.collected = true;
            pickupItem(headDrop.itemId);
            State.dialogue = {
              lines: [
                `[ You lift what remains of one of the four. ]`,
                `[ This is not a trophy. It is what the God of Chaos left behind when the spirit departed - the prison, not the prisoner. ]`,
                `[ Bring it to the great door in the Cathedral. Let it open what it was made to seal. ]`,
              ],
              index: 0, speaker: '[ A Weight You Carry ]',
            };
          }
        }
      }

      // ── Head placement on Cathedral door ─────────────────────────────────
      if (zoneId === 'cathedral' && !State.dialogue && !State.cutscene) {
        const bd = z.bigDoor;
        if (bd) {
          const doorDist = Math.abs(P.x - (bd.x + bd.w / 2));
          if (doorDist < 200 && isInteract() && !prevInteract) {
            // Check if player has any unplaced heads
            const HEAD_KEYS = ['fire', 'water', 'air', 'plants'];
            let placed = false;
            for (const key of HEAD_KEYS) {
              const headId = `head_${key}`;
              if (FLAGS.inventory.includes(headId) && !FLAGS.bossHeadsPlaced[key]) {
                FLAGS.bossHeadsPlaced[key] = true;
                // Remove from inventory
                const idx = FLAGS.inventory.indexOf(headId);
                if (idx !== -1) FLAGS.inventory.splice(idx, 1);
                placed = true;
                const NAME = {
                  fire:   'the Guardian of Flame - the fire spirit, released',
                  water:  'the Sovereign of the Abyss - the water spirit, released',
                  air:    'the Lord of Storms - the air spirit, released',
                  plants: 'the Mother of Roots - the root spirit, released',
                };
                State.dialogue = {
                  lines: [
                    `[ You place the remains of ${NAME[key]} upon the door. ]`,
                    FLAGS.allHeadsPlaced
                      ? '[ The great door opens. Beyond it: the catacombs. The stone floor where the ritual diagram is still drawn. ]'
                      : `[ ${Object.values(FLAGS.bossHeadsPlaced).filter(Boolean).length}/4 seals broken. The door remembers what it was built to open. ]`,
                  ],
                  index: 0, speaker: '[ The Accord ]',
                };
                break;
              }
            }
            if (!placed && doorDist < 200) {
              // Check if door is open to enter chaos
              if (FLAGS.allHeadsPlaced) {
                // Portal handled in physics/portals - just show hint if near and all heads placed
              }
            }
          }
        }
      }

      // ── Exp boss defeated - restore real boss fight ───────────────────────
      if (State.boss && State.boss._isExpBoss && State.boss.dead) {
        const saved = State.boss._savedBoss;
        State.boss = saved || null;
        if (State.boss) {
          State.boss.attackTimer = 90; // brief grace period
        }
      }

      // ── World intro - fires exactly once, very first time game is played ─
      if (!FLAGS._cutsceneWorldIntroDone && !State.cutscene) {
        triggerWorldIntro();
      }

      // Lunaire rescue in fire zone
      if (zoneId === 'fire' && P.hp < 20 && FLAGS.lunaireStage === 1 && !FLAGS._lunaireFireSave && !State.cutscene) {
        FLAGS._lunaireFireSave = true;
        triggerLunaireRescue();
      }

      // Book found trigger
      if (FLAGS.hasBook && !FLAGS._cutsceneBookDone && !State.cutscene) {
        triggerBookFound();
      }

      // Big door cutscene - fires when all 4 heads are placed
      if (FLAGS.allHeadsPlaced && !FLAGS._cutsceneDoorDone && !State.cutscene) {
        triggerDoorOpen();
      }

      // Post-boss cutscenes
      const BOSS_CUTSCENES = {
        fire: {
          name: 'Guardian of the Flame',
          lore: 'The fire remembers what it was before the God gave it a body. Warmth. Direction. Purpose that did not burn.',
          color: '#ff6600',
          weapon: 'Divine Lance',
          postDeathLines: [
            { speaker: 'Guardian of the Flame', text: '...' },
            { speaker: 'Guardian of the Flame', text: 'There it is.' },
            { speaker: 'Guardian of the Flame', text: 'Warmth. I remember now: warmth is not the same as heat. I had forgotten the difference.' },
            { speaker: 'Guardian of the Flame', text: 'Twelve years of burning at everything. Twelve years of the fire having nowhere to go.' },
            { speaker: 'Guardian of the Flame', text: '...' },
            { speaker: 'Guardian of the Flame', text: 'Tell the world the fire is sorry. Not for what it did, it did not have a choice.ice. For how long it took someone to come.' },
            { speaker: 'Guardian of the Flame', text: 'The hearths will light again. They will know how.' },
          ],
        },
        water: {
          name: 'Sovereign of the Abyss',
          lore: 'The water remembers how it moved before despair weighted it into something stationary and crushing.',
          color: '#1166ee',
          weapon: 'Divine Shield',
          postDeathLines: [
            { speaker: 'Sovereign of the Abyss', text: '...' },
            { speaker: 'Sovereign of the Abyss', text: "It's moving again." },
            { speaker: 'Sovereign of the Abyss', text: 'The water. There is... a direction. Do you feel that? It is going somewhere.' },
            { speaker: 'Sovereign of the Abyss', text: 'I had forgotten water was supposed to go somewhere. Twelve years of pressing and pressing and never arriving anywhere.' },
            { speaker: 'Sovereign of the Abyss', text: '...' },
            { speaker: 'Sovereign of the Abyss', text: 'The things I preserved, they will find their way up. Give them time.' },
            { speaker: 'Sovereign of the Abyss', text: 'The deep is patient. That part was always true.' },
          ],
        },
        air: {
          name: 'Lord of Storms',
          lore: 'The air remembers what freedom felt like before madness made it directionless.',
          color: '#44aadd',
          weapon: 'Divine Armor',
          postDeathLines: [
            { speaker: 'Lord of Storms', text: 'I can-' },
            { speaker: 'Lord of Storms', text: 'I can finish a-' },
            { speaker: 'Lord of Storms', text: '...' },
            { speaker: 'Lord of Storms', text: 'I can finish a sentence.' },
            { speaker: 'Lord of Storms', text: "I have not been able to do that in... I do not know how long. The madness circles. Circles. Won't land." },
            { speaker: 'Lord of Storms', text: 'You gave it something to land on.' },
            { speaker: 'Lord of Storms', text: '...' },
            { speaker: 'Lord of Storms', text: 'I have things to carry again. Intentions. Small ones. Someone\'s words trying to reach someone else.' },
            { speaker: 'Lord of Storms', text: 'I will take them. That is what the wind does. It takes things where they need to go.' },
            { speaker: 'Lord of Storms', text: '...' },
            { speaker: 'Lord of Storms', text: 'Thank you for the direction.' },
          ],
        },
        plants: {
          name: 'Mother of Roots',
          lore: 'The roots remember the long patience of growth. The quiet work of it. Memory, undistorted.',
          color: '#33cc55',
          weapon: 'Lunar Artefact',
          postDeathLines: [
            { speaker: 'Mother of Roots', text: '...' },
            { speaker: 'Mother of Roots', text: 'The roots are already moving.' },
            { speaker: 'Mother of Roots', text: 'New growth. Underneath us. It started when the first Guardian was freed. It has been waiting for permission.' },
            { speaker: 'Mother of Roots', text: 'Memory is a heavy thing to carry alone. Held in one place with nowhere to give it. It becomes grief. That is what I was.' },
            { speaker: 'Mother of Roots', text: '...' },
            { speaker: 'Mother of Roots', text: 'But grief is not the same as memory. I confused them for too long.' },
            { speaker: 'Mother of Roots', text: 'I am going back into the ground now. Where I belong.' },
            { speaker: 'Mother of Roots', text: 'What I held, all of it, it will go into the roots. The grove will carry it forward.' },
            { speaker: 'Mother of Roots', text: '...' },
            { speaker: 'Mother of Roots', text: 'You were witnessed here. The roots will remember you. That is the highest thing I can offer.' },
          ],
        },
      };
      for (const [key, bc] of Object.entries(BOSS_CUTSCENES)) {
        if (FLAGS.bossKilled[key] && !FLAGS[`_cutsceneBoss_${key}`] && !State.cutscene) {
          triggerBossKilled(key, bc.name, bc.lore, bc.color, bc.weapon, bc.postDeathLines);
        }
      }

      // Final cutscene - fires once boss dies, waits for any active dialogue to finish
      if (State.pendingFinalCutscene && !State.cutscene && !State.dialogue) {
        const type = State.pendingFinalCutscene;
        State.pendingFinalCutscene = null;
        triggerFinalCutscene(type);
      }

      if (P.dead && !State.showDeathScreen) {
        setTimeout(() => { State.showDeathScreen = true; }, 600);
      }
    }

    // updateCutscene runs regardless of player death so final cutscene always plays
    updateCutscene(dt);
    updateDeathScreen(dt);
  }

  // ── Render ──────────────────────────────────────────────────────────────────
  drawFrame(enemies, npcs);
  requestAnimationFrame(frame);
}

init();
requestAnimationFrame(frame);
