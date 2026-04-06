// bosses.js - boss definitions, triggers, AI

import { FLAGS } from './gameflags.js';
import { ZONES } from './zones/zones.js';
import { P, State } from './state.js';
import { getDamageReduction } from './items.js';
import { triggerFinalCutscene } from './cutscenes.js';
import { GY } from './constants.js';

const BOSS_ZONES = {
  fire:           'boss_fire',
  water:          'boss_water',
  air:            'boss_air',
  plants:         'boss_plants',
  chaos:          'boss_chaos',
  corrupt:        'boss_corrupt',
  // ruins has no boss
  // Secret dungeon bosses - each in their own dungeon zone
  dungeon_fire:   'boss_serpent',
  dungeon_water:  'boss_golem',
  dungeon_air:    'boss_dragon',
  dungeon_plants: 'boss_lunaire_true',
};

const BOSS_DEFS = {
  boss_fire: {
    name:'Guardian of the Flame', acc:'#ff6600',
    x:7400,y:700, w:80,h:90, hp:1100,
    damage:14, phase:1, maxPhase:2,
    arenaLeft:7000, arenaRight:7960,
    flagKey:'fire',
    p2Threshold:0.60, p2DamageMult:1.571,
    lore:"The fire remembers what it was before the God gave it a body. Warmth. Direction. Purpose that did not burn.",
    preFight: [
      "There was a warmth here once. Before the God gave me this body.",
      "The ritual did not destroy the fire spirit. It buried it. Inside this shape. Inside this burning.",
      "I feel it still. It has been screaming since the night of the summoning.",
      "I cannot let you pass. That is the only thing I still am.",
      "Survive this. That is how you free me.",
    ],
    phase2Line: "There it is. The warmth underneath. I can feel it still, what I was before this shape. Don't stop.",
  },
  boss_water: {
    name:'Sovereign of the Abyss', acc:'#1166ee',
    x:7400,y:700, w:70,h:100, hp:1000,
    damage:16, phase:1, maxPhase:2,
    arenaLeft:7000, arenaRight:7960,
    flagKey:'water',
    p2Threshold:0.55, p2DamageMult:1.5,
    lore:"The water remembers how it moved before despair weighted it into something stationary and crushing.",
    preFight: [
      "...",
      "You have come a long way.",
      "I have watched you from the deep. Watched you move through the despair this zone has become.",
      "The water spirit was not made for stillness. For twelve years I have been pressing outward in every direction and going nowhere.",
      "...",
      "I will not make this easy. The God built this body well.",
      "But I will tell you now what I could not tell the others who came:",
      "I want you to win.",
    ],
    phase2Line: "The deep remembers the way it moved. There. I can almost feel it. The direction. Keep going.",
  },
  boss_air: {
    name:'Lord of Storms', acc:'#44aadd',
    x:7400,y:400, w:85,h:75, hp:950,
    damage:15, phase:1, maxPhase:2,
    arenaLeft:7000, arenaRight:7960,
    flagKey:'air', flies:true,
    p2Threshold:0.50, p2DamageMult:1.467,
    lore:"The air remembers what freedom felt like before madness made it directionless.",
    preFight: [
      "You made it up here.",
      "That is - that is something. The climb alone -",
      "I lose - thoughts. Mid-sentence. The madness. The Accord breaking gave the air freedom without - without the thing that makes freedom different from just - moving.",
      "I have been circling for twelve years. You are the first thing I have found that has a direction.",
      "I do not know if I can - I cannot promise the fight will make -",
      "Just. Go. Show me what direction looks like again.",
    ],
    phase2Line: "There. That is... I remember that. The wind carrying something. Somewhere. With intention. I remember.",
  },
  boss_plants: {
    name:'Mother of Roots', acc:'#33cc55',
    x:7400,y:700, w:100,h:80, hp:1050,
    damage:18, phase:1, maxPhase:2,
    arenaLeft:7000, arenaRight:7960,
    flagKey:'plants',
    p2Threshold:0.45, p2DamageMult:1.556,
    lore:"The roots remember the long patience of growth. The quiet work of it. Memory, undistorted.",
    preFight: [
      "...",
      "You have been careful in this zone. The roots told me.",
      "The roots tell me everything. That is the burden of the element of memory - nothing is forgotten.",
      "The God gave me this body and the weight of everything this zone has endured since the Accord broke. I hold it all.",
      "Twelve years of memory that should have been growth.",
      "I am ready to put it down. Show me that what comes after deserves to carry it forward.",
    ],
    phase2Line: "The roots are already beginning. Underneath us. New growth. It started when the first Guardian was freed. Finish it.",
  },
  boss_chaos: {
    name:"Chosen of Chaos", acc:'#aa44ff',
    x:7400,y:700, w:90,h:95, hp:2000,
    damage:22, phase:1, maxPhase:3,
    arenaLeft:7000, arenaRight:8000,
    flagKey:'eluChaos', isFinal:true,
    p2Threshold:0.65, p2DamageMult:1.273,
    p3Threshold:0.30, p3DamageMult:1.214,
    lore:"A scholar. A reader. Someone who reasoned their way to the wrong conclusion and chose it freely.",
    get preFight() {
      if (FLAGS.hasTrueEnding) {
        return [
          "You carry their artifacts.",
          "The fire spirit's Lance. The water spirit's Shield. The storm's Armor. The root's moonlight.",
          "Les Briseurs said those things could not be turned against the Chaos. They said the ritual was permanent.",
          "...",
          "They were wrong about everything else.",
          "Maybe they were wrong about that too.",
          "I still believe the void is the truth beneath things. I am not moving. I want you to understand that is a choice, not a compulsion.",
          "Show me the choice is wrong.",
        ];
      }
      return [
        "You freed four of them. I watched every one.",
        "The elemental spirits - bound, suffering, released. I will grant you that much: it was well done.",
        "Les Briseurs gave their lives to find what was beneath the Accord. I read their work. I understood it.",
        "The God of Chaos did not corrupt me. I read the texts and I reasoned my way here and I decided.",
        "The Accord is a cage. Balance requires enforcement. The void is the truth the world was built to avoid acknowledging.",
        "You come here with a sword and whatever is left of your conviction.",
        "Let me show you what conviction without doubt looks like.",
      ];
    },
    phase2Line: "The argument was perfect. The conclusion was right. How are you still -",
    phase3Line: "... Maybe the cage was never the point. Maybe the conversation was.",
    get postDeathLines() {
      if (FLAGS.hasTrueEnding) {
        return [
          { speaker: 'Chosen of Chaos', text: '...' },
          { speaker: 'Chosen of Chaos', text: 'All five.' },
          { speaker: 'Chosen of Chaos', text: 'You carried all five and you are still here, and you have not tried to use them for anything except this. Closing the door.' },
          { speaker: 'Chosen of Chaos', text: '...' },
          { speaker: 'Chosen of Chaos', text: 'I chose the void willingly. I want you to know that. No whispers, no corruption. I read the texts and I reasoned my way here and I decided.' },
          { speaker: 'Chosen of Chaos', text: 'And I was wrong.' },
          { speaker: 'Chosen of Chaos', text: 'Not about the Accord being constructed. Not about balance requiring work. Those things are true.' },
          { speaker: 'Chosen of Chaos', text: 'Wrong about what follows from them.' },
          { speaker: 'Chosen of Chaos', text: '...' },
          { speaker: 'Chosen of Chaos', text: 'A cage and a home can be built from the same materials. I only ever looked at the walls.' },
          { speaker: 'Chosen of Chaos', text: 'Go finish it. Close the door properly. Tell the world it is allowed to be a home.' },
        ];
      }
      return [
        { speaker: 'Chosen of Chaos', text: '...' },
        { speaker: 'Chosen of Chaos', text: 'I still think I was right.' },
        { speaker: 'Chosen of Chaos', text: 'The Accord is a cage. Balance requires enforcement. The void is the truth beneath things.' },
        { speaker: 'Chosen of Chaos', text: '...' },
        { speaker: 'Chosen of Chaos', text: 'But.' },
        { speaker: 'Chosen of Chaos', text: 'You are standing here. The four spirits are free. The world is breathing again.' },
        { speaker: 'Chosen of Chaos', text: 'And I cannot find the flaw in that. I have been looking for it and I cannot find it.' },
        { speaker: 'Chosen of Chaos', text: '...' },
        { speaker: 'Chosen of Chaos', text: 'Maybe being right about what something is does not mean you are right about what to do with it.' },
        { speaker: 'Chosen of Chaos', text: 'I had not considered that. I should have considered that.' },
        { speaker: 'Chosen of Chaos', text: 'The door is open. What is below is yours to deal with now.' },
      ];
    },
  },
  boss_corrupt: {
    name:"God of Chaos", acc:'#ff2244',
    x:1200,y:GY, w:110,h:110, hp:2800,
    damage:20, phase:1, maxPhase:4,
    arenaLeft:0, arenaRight:1400,
    flagKey:'dieuChaos', isTrueFinal:true,
    p2Threshold:0.75, p2DamageMult:1.3,
    p3Threshold:0.45, p3DamageMult:1.231,
    p4Threshold:0.15, p4DamageMult:0.875,
    lore:"It did not come to destroy the world. It came because the door was opened and it was curious.",
    preFight: [
      "...",
      "You brought all five.",
      "I have been watching since you arrived at the Cathedral. I watch everything that comes through here - it is all I do in this place.",
      "Four spirits freed. The Accord nearly whole. The fifth fragment recovered from someone who had the wisdom to be afraid of herself.",
      "I have seen mortals attempt this eleven times. Different people. Different eras. Eleven different ways of stopping.",
      "...",
      "You are in the catacombs now. The place where the ritual happened. The heretics drew the diagram on this floor - you can still see the lines.",
      "This is a conversation, not a battle. But I understand you need it to feel like the second thing to be able to do the first.",
      "So. Show me what you brought.",
    ],
    phase2Line: "The fire spirit's memory. The water spirit's patience. The air spirit's direction. The root spirit's grief turned into growth. And the center: balance, held by someone who does not claim to embody it. Yes. I see it.",
    phase3Line: "It has been a very long time since anything in this world surprised me. I find I do not mind.",
    phase4Line: "...Is this what finishing feels like? I had forgotten it was possible. Close the door. Properly, from the inside. The world has more to say. I will listen from the void.",
  },
  boss_lunaire: {
    name:'Lunaire', acc:'#ddeeff',
    x:4200,y:700, w:36,h:56, hp:600,
    damage:15, phase:1, maxPhase:2,
    arenaLeft:3800, arenaRight:5000,
    flagKey:'lunaire', isSecret:true,
    lore:"She was not a villain. She was someone who stopped moving because she was afraid of herself.",
    preFight: [
      "You found this place.",
      "...",
      "I put the artifact here because I did not trust myself with it. Two years ago. Maybe longer - I have lost track.",
      "The fifth element. The Accord's center. Balance itself, crystallized into the only form the spirit could manage before it dispersed.",
      "I found it before I understood what it was. And then I understood, and I understood what I could do with it, and I -",
      "I stopped.",
      "...",
      "The God whispered to me. Not commands - suggestions. Reasonable ones. It said: you could hold all five. You could restore everything yourself. You could be the one who decides what balance means.",
      "The worst part is I could. I am capable of it. That is not arrogance. It is why I am still down here.",
      "...",
      "I need to know that someone else is strong enough to carry this. That the world does not need me to be the one.",
      "So - show me. Please.",
    ],
    phase2Line: "You are not stopping. ... Good. Do not.",
    dropItem:'lunar_artifact',
  },

  // Secret dungeon bosses
  boss_serpent: {
    name:'Ancient Serpent', acc:'#ff4400',
    x:2800,y:750, w:100,h:60, hp:1600,
    damage:20, phase:1, maxPhase:2,
    arenaLeft:2310, arenaRight:3200,
    flagKey:'serpent',
    p2Threshold:0.50, p2DamageMult:1.5,
    lore:"It guarded the Lance for twelve years in the dark. That changes something.",
    preFight: [
      "The fire spirit placed me here before the God took it.",
      "'Guard the Lance,' it said. 'Until someone arrives who understands what fire is supposed to do.'",
      "Twelve years underground. The Chaos has reached even here - I have felt it in the stone. In myself.",
      "I do not know anymore how much of what I am is what the spirit left me, and how much is twelve years of waiting in the dark.",
      "Test me. I will test you. That is the only honest way to do this.",
    ],
    phase2Line: "Good. The fire spirit chose well. It left this to someone who would not break under heat. Almost done. Take it properly.",
    postDeathLines: [
      { speaker: 'Ancient Serpent', text: 'Hah.' },
      { speaker: 'Ancient Serpent', text: 'Good. That is... good.' },
      { speaker: 'Ancient Serpent', text: 'Twelve years underground and I still know how to recognize someone worthy of the fire\'s trust.' },
      { speaker: 'Ancient Serpent', text: 'The Lance is not a weapon. Remember that when you use it. It is a direction: the fire spirit remembers what heat does when it knows where it is going.' },
      { speaker: 'Ancient Serpent', text: 'Point it true.' },
      { speaker: 'Ancient Serpent', text: '...' },
      { speaker: 'Ancient Serpent', text: 'The spirit chose well, leaving it here. I chose well, guarding it. That is enough for me.' },
    ],
    dropItem:'lance_divine',
  },
  boss_golem: {
    name:'Ancient Golem', acc:'#4488cc',
    x:2700,y:750, w:90,h:100, hp:1400,
    damage:20, phase:1, maxPhase:2,
    arenaLeft:2310, arenaRight:3200,
    flagKey:'golem',
    p2Threshold:0.45, p2DamageMult:1.4,
    lore:"It was built to hold something safe. It did. Even broken, it did.",
    preFight: [
      ".",
      "..",
      "The Tidekeeper left instructions.",
      "Point one: confirm the Accord is being restored. Points two through seven: test the one who claims to be restoring it.",
      "I have been down here long enough that the Chaos has touched the stone around me. Not me. The stone.",
      "I notice things like that.",
      "Instructions say: if they pass the test, give them the Shield. The Shield is not a weapon. It is the memory of what it means to hold something back without breaking.",
      "Test begins now.",
    ],
    phase2Line: "Recalibrating. You are more than the initial assessment suggested. The Tidekeeper built that into the instructions too. It said that would probably happen.",
    postDeathLines: [
      { speaker: 'Ancient Golem', text: 'Assessment complete.' },
      { speaker: 'Ancient Golem', text: 'Result: adequate. Exceptional in several categories the Tidekeeper flagged as most important.' },
      { speaker: 'Ancient Golem', text: '...' },
      { speaker: 'Ancient Golem', text: 'The Tidekeeper left one final instruction. To be read only after the test was passed.' },
      { speaker: 'Ancient Golem', text: "It says: 'If you're reading this, something went right. The Shield is not for blocking. It is for holding, the way the deep holds things safely until the surface is ready. Hold what needs holding. Let go when it is time.'" },
      { speaker: 'Ancient Golem', text: "It also says: 'Tell them I mapped everything. Even the exit. Even what comes after. It is going to be fine.'" },
      { speaker: 'Ancient Golem', text: 'Delivering message. Message delivered.' },
      { speaker: 'Ancient Golem', text: 'Shutting down.' },
    ],
    dropItem:'shield_divine',
  },
  boss_dragon: {
    name:'Corrupted Dragon', acc:'#22aaff',
    x:2750,y:700, w:110,h:80, hp:1350,
    damage:18, phase:1, maxPhase:3,
    arenaLeft:2310, arenaRight:3200,
    flagKey:'dragon', flies:true,
    p2Threshold:0.60, p2DamageMult:1.333,
    p3Threshold:0.25, p3DamageMult:1.25,
    lore:"It healed wrong. It guarded the Armor anyway.",
    preFight: [
      "The air spirit found me here. Wounded. Lost. It sheltered me when I could not fly.",
      "It said: heal. When you are whole, guard what I am leaving in your care.",
      "Then the ritual happened. The God reached everything. Even down here.",
      "I healed wrong.",
      "I have been wrong ever since. I remember what the spirit asked me to do. I remember what I was before.",
      "But twelve years is a long time to be wrong.",
      "I cannot give you the Armor. Not until I know if you are worth the spirit's trust.",
      "I know I am not anymore. Prove you are.",
    ],
    phase2Line: "It believed in me. The spirit. I remember that. Even now.",
    phase3Line: "Enough. It is yours. Take it and fly further than I could.",
    postDeathLines: [
      { speaker: 'Corrupted Dragon', text: '...' },
      { speaker: 'Corrupted Dragon', text: 'The wind spirit believed in me.' },
      { speaker: 'Corrupted Dragon', text: 'I spent twelve years trying to figure out if I deserved that.' },
      { speaker: 'Corrupted Dragon', text: 'Maybe deserving is not the point. Maybe the point is what you do with the belief someone placed in you.' },
      { speaker: 'Corrupted Dragon', text: '...' },
      { speaker: 'Corrupted Dragon', text: 'I healed wrong. I know that. The Chaos reached me before I was whole and I have been wrong-shaped ever since.' },
      { speaker: 'Corrupted Dragon', text: 'But I guarded the Armor. Even wrong-shaped, I guarded it.' },
      { speaker: 'Corrupted Dragon', text: 'That has to count for something.' },
      { speaker: 'Corrupted Dragon', text: '...' },
      { speaker: 'Corrupted Dragon', text: 'The Armor is the memory of weathering. Not winning, weathering. Wear it like that.' },
      { speaker: 'Corrupted Dragon', text: 'I am going to try flying again. See what it feels like now.' },
    ],
    dropItem:'armor_divine',
  },
  boss_lunaire_true: {
    name:'Lunaire', acc:'#c8d8ff',
    x:2680,y:750, w:36,h:56, hp:1800,
    damage:24, phase:1, maxPhase:3,
    arenaLeft:2310, arenaRight:3200,
    flagKey:'lunaire',
    p2Threshold:0.60, p2DamageMult:1.417,
    p3Threshold:0.25, p3DamageMult:1.176,
    lore:"She was not a villain. She was someone who stopped moving because she was afraid of herself.",
    get preFight() {
      if (FLAGS.lunaireStage === 0) {
        return [
          "...",
          "Who are you.",
          "This sanctuary is sealed. No one should be here.",
          "I left the artifact here because I could not trust myself with it. I did not expect someone to follow.",
          "Leave now. I will not ask twice.",
          "...You are not leaving.",
          "Then I will remove you myself.",
        ];
      }
      if (FLAGS.lunaireStage < 3) {
        return [
          "You found this place.",
          "I hoped you would not.",
          "...",
          "The fifth artifact. The Accord's center. I found it and I understood what it was and I stopped moving.",
          "I did not want anyone to find me here. Least of all someone I have been watching carry all of this.",
          "I cannot let you take it. Not yet. Not until I know.",
          "...",
          "I am sorry.",
        ];
      }
      return [
        "You came.",
        "...",
        "I have been down here for two years telling myself I was protecting the world from what I might do with the artifact.",
        "Telling myself the safest thing was to stay. Not move. Not decide. Not risk.",
        "...",
        "The God's whisper was so elegant. 'You could restore everything yourself. You could be the one who decides what balance means.'",
        "And the worst part - the part I could not escape - was that it was true. I could. I am capable of it.",
        "Being capable of something and being the right person to do it are different things.",
        "I learned that down here. It took two years.",
        "...",
        "I need you to take this from me. Not because I am weak.",
        "Because I have been holding it alone for so long I could not remember what it felt like to trust that someone else could carry it.",
        "Show me.",
      ];
    },
    phase2Line: "You are not stopping. ... Good. Do not.",
    phase3Line: "...You really are not going to let me go, are you.",
    postDeathLines: [
      { speaker: 'Lunaire', text: '...' },
      { speaker: 'Lunaire', text: 'You won.' },
      { speaker: 'Lunaire', text: '...' },
      { speaker: 'Lunaire', text: 'I have been down here for two years telling myself I was protecting the world from what I might do with the artifact.' },
      { speaker: 'Lunaire', text: 'Telling myself the safest thing was to stay. Not move. Not decide. Not risk.' },
      { speaker: 'Lunaire', text: '...' },
      { speaker: 'Lunaire', text: 'Being capable of something and being the right person to do it are different things. I learned that down here. It took two years and it cost the world time it did not have.' },
      { speaker: 'Lunaire', text: '...' },
      { speaker: 'Lunaire', text: 'You came. You were strong enough. That is the thing I needed to know and could not figure out how to ask for.' },
      { speaker: 'Lunaire', text: 'I needed someone to take this from me. Not because I am weak.' },
      { speaker: 'Lunaire', text: 'Because I had been holding it alone for so long I could not remember what it felt like to trust that someone else could carry it.' },
      { speaker: 'Lunaire', text: '...' },
      { speaker: 'Lunaire', text: 'The artifact is yours. Take it and go close the door. I will be right behind you.' },
      { speaker: 'Lunaire', text: '...' },
      { speaker: 'Lunaire', text: 'I think I am going to be alright.' },
      { speaker: 'Lunaire', text: 'I have not said that in two years either. It feels strange. Good-strange.' },
      { speaker: 'Lunaire', text: 'Go. I will catch up.' },
    ],
    dropItem:'lunar_artifact',
  },
};

export let bossProjectiles = [];
export let zoneAliveCount = 0; // enemies remaining before boss gate opens

export function checkBossTrigger(zoneId, currentBoss, enemies) {
  if (currentBoss) return currentBoss;
  const bossId = BOSS_ZONES[zoneId];
  if (!bossId) return null;
  const def = BOSS_DEFS[bossId];
  if (!def) return null;
  if (FLAGS.bossKilled[def.flagKey]) {
    // Boss already dead - keep anteroom + boss gates open, keep head lootable
    _openGates(zoneId);
    return null;
  }

  // Boss only appears once every non-neutral enemy in the zone is dead
  // isNeutral = the spirit NPC itself; isNeutralTarget = enemies the spirit asks you to hunt
  // Neither should block the boss gate - they are optional side content
  const aliveCount = (enemies||[]).filter(
    e => e.state !== 'dead' && !e.isNeutral && !e.isNeutralTarget
  ).length;
  zoneAliveCount = aliveCount;

  if (aliveCount > 0) return null;

  // Open both the anteroom gate AND the boss room gate once enemies are cleared
  const z = ZONES[zoneId];
  if (z) {
    for (const p of z.plats) {
      if (p._bossGate || p._anteroomGate) p.solid = false;
    }
  }

  if (P.x > def.arenaLeft && P.x < def.arenaRight) {
    // ── Lunaire true form: check requirements BEFORE locking the room ──────────
    // If player isn't ready, push them back out and show a message - don't trap them.
    if (bossId === 'boss_lunaire_true') {
      const hasLance  = FLAGS.inventory.includes('lance_divine');
      const hasShield = FLAGS.inventory.includes('shield_divine');
      const hasArmor  = FLAGS.inventory.includes('armor_divine');
      const hasMet    = FLAGS.lunaireStage >= 1;

      if (!hasMet || !hasLance || !hasShield || !hasArmor) {
        // Eject player back to just before the arena entrance
        P.x = def.arenaLeft - P.w;
        P.vx = -2;
        if (!def._strangerWarned) {
          def._strangerWarned = true;
          const missingWeapons = [
            !hasLance  && 'Divine Lance',
            !hasShield && 'Divine Shield',
            !hasArmor  && 'Divine Armor',
          ].filter(Boolean);
          const weaponLine = missingWeapons.length > 0
            ? `[ Missing: ${missingWeapons.join(', ')}. ]`
            : '[ You have not found her yet. She is in one of the four elemental zones. ]';
          State.dialogue = {
            lines: [
              '...',
              '[ A presence fills the chamber. ]',
              '[ It does not move. It is watching you. ]',
              '[ You are not ready. ]',
              weaponLine,
            ],
            index: 0, speaker: '[ Lunar Sanctuary ]',
          };
        }
        return null;  // never reach the lock code below
      }
    }

    // Re-seal the boss gate to lock the player in for the fight
    // (dungeons use the coordinate clamp instead; main-zone bosses use the physical wall)
    if (!def.isSecret && z) {
      const bossGate = z.plats.find(p => p._bossGate);
      if (bossGate) bossGate.solid = true;
    }
    // Hard-lock the player inside the arena by storing arenaLeft in State.
    // physics.js clamps P.x >= dungeonBossLockX every frame - no plat involved.
    if (def.isSecret) State.dungeonBossLockX = def.arenaLeft;
    State.bossRoomLocked = true;
    if (!def._warned) {
      def._warned = true;
      State.dialogue = {
        lines: ['[ The zone falls silent. ]', '[ Something old and vast stirs in the dark ahead... ]'],
        index: 0, speaker: '[ Omen ]',
      };
      return null;
    }
    if (!def._preFightDone) {
      def._preFightDone = true;
      if (def.preFight && def.preFight.length > 0) {
        State.dialogue = { lines: def.preFight, index: 0, speaker: def.name };
        return null;
      }
    }
    if (!def._spawnTimer) def._spawnTimer = 0;
    def._spawnTimer++;
    if (def._spawnTimer < 40) return null;
    return spawnBoss(bossId, def);
  }
  return null;
}

// Open all gates in a zone (used when revisiting after boss kill)
function _openGates(zoneId) {
  const z = ZONES[zoneId];
  if (!z) return;
  for (const p of z.plats) {
    if (p._bossGate || p._anteroomGate) p.solid = false;
  }
  State.dungeonBossLockX = null;
  State.bossRoomLocked = false;
}

function spawnBoss(id, def) {
  // Resolve any getter (e.g. preFight may be dynamic based on game state)
  const preFight = typeof def.preFight === 'function' ? def.preFight() : def.preFight;
  return {
    id, ...def,
    preFight,
    currentHp: def.hp, maxHp: def.hp,
    vx:0, vy:0, facing:-1,
    state:'intro',
    introTimer: 180,
    attackTimer: 0, attackPattern: 0,
    onGround: true, dead: false, introDone: false,
    noKnockback: false,
  };
}

export function updateBoss(boss, plats, dt) {
  if (!boss || boss.dead) return boss;

  bossProjectiles = bossProjectiles.filter(p=>{
    p.x+=p.vx*dt; p.y+=p.vy*dt; p.life-=dt;
    if (p._gravity) p.vy += p._gravity * dt;
    return p.life>0;
  });

  if (boss.state==='intro') {
    boss.introTimer -= dt;
    if (boss.introTimer<=0) boss.state='fight';
    return boss;
  }

  if (!boss.flies) {
    boss.vy = Math.min(boss.vy + 0.54*dt, 20);
    boss.x += boss.vx*dt; boss.y += boss.vy*dt;
    for (const pl of plats) {
      if (!pl.solid) continue;
      const hw=boss.w/2,hh=boss.h/2;
      const bcx=boss.x,bcy=boss.y-hh;
      const pcx=pl.x+pl.w/2,pcy=pl.y+pl.h/2;
      const ox=(hw+pl.w/2)-Math.abs(bcx-pcx), oy=(hh+pl.h/2)-Math.abs(bcy-pcy);
      if(ox>0&&oy>0){
        if(ox<oy){boss.x+=bcx<pcx?-ox:ox;boss.vx=0;}
        else{if(bcy<pcy){boss.y=pl.y;boss.vy=0;boss.onGround=true;}else{boss.y=pl.y+pl.h+boss.h;boss.vy=0;}}
      }
    }
  } else {
    boss.x += boss.vx*dt; boss.y += boss.vy*dt;
  }

  boss.x = Math.max(boss.arenaLeft+boss.w/2, Math.min(boss.arenaRight-boss.w/2, boss.x));
  boss.facing = P.x < boss.x ? -1 : 1;
  boss.attackTimer -= dt;

  if (boss.state==='fight') _bossAI(boss, dt);

  const hpPct = boss.currentHp / boss.maxHp;
  const p2T = boss.p2Threshold ?? 0.60;
  const p3T = boss.p3Threshold ?? 0.35;
  const p4T = boss.p4Threshold ?? 0.18;
  const p2M = boss.p2DamageMult ?? 1.4;
  const p3M = boss.p3DamageMult ?? 1.25;
  const p4M = boss.p4DamageMult ?? 1.15;
  if (boss.phase===1 && hpPct<p2T && boss.maxPhase>=2) {
    boss.phase=2; boss.attackTimer=60; boss.damage=Math.round(boss.damage*p2M);
    if (boss.phase2Line) State.dialogue = { lines:[boss.phase2Line], index:0, speaker:boss.name };
  }
  if (boss.phase===2 && hpPct<p3T && boss.maxPhase>=3) {
    boss.phase=3; boss.attackTimer=60; boss.damage=Math.round(boss.damage*p3M);
    if (boss.phase3Line) State.dialogue = { lines:[boss.phase3Line], index:0, speaker:boss.name };
  }
  if (boss.phase===3 && hpPct<p4T && boss.maxPhase>=4) {
    boss.phase=4; boss.attackTimer=60; boss.damage=Math.round(boss.damage*p4M);
    if (boss.phase4Line) State.dialogue = { lines:[boss.phase4Line], index:0, speaker:boss.name };
  }

  // Melee hit player
  if (boss.attackTimer<=0) {
    const ddx=Math.abs(P.x-boss.x), ddy=Math.abs((P.y-P.h/2)-(boss.y-boss.h/2));
    const hitW = boss.w/2 + P.w/2, hitH = boss.h/2 + P.h/2;
    if(ddx<hitW&&ddy<hitH&&P.postHitInvince<=0&&!P.parrying){
      _bossHitPlayer(boss); boss.attackTimer=40;
    } else if(P.parrying&&ddx<hitW&&ddy<hitH){
      // Lunaire: parry freeze scales with phase
      if ((boss.id === 'boss_lunaire' || boss.id === 'boss_lunaire_true')) {
        if (boss.phase >= 3) {
          boss.attackTimer = 3 * 60;   // 3s full freeze in phase 3
          if (boss._lunairePauseTimer !== undefined) boss._lunairePauseTimer = 3 * 60;
        } else if (boss.phase >= 2) {
          boss.attackTimer = 1 * 60;   // 1s stagger in phase 2
        } else {
          boss.attackTimer = 30;        // half-second brief pause in phase 1
        }
      } else {
        boss.attackTimer = 80;
      }
    }
  }

  // Projectile hits
  for (const proj of bossProjectiles) {
    if(P.postHitInvince>0||P.invincible>0) continue;
    if(P.parrying){proj.life=-1;continue;}
    const pr = proj.r || 6;
    if(proj.x>P.x-P.w/2-pr&&proj.x<P.x+P.w/2+pr&&proj.y>P.y-P.h-pr&&proj.y<P.y+pr){
      _bossHitPlayer(proj); proj.life=-1;
    }
  }

  return boss;
}

function _bossAI(boss, dt) {
  switch (boss.id) {
    case 'boss_fire':         _aiFireBoss(boss, dt); break;
    case 'boss_water':        _aiWaterBoss(boss, dt); break;
    case 'boss_air':          _aiAirBoss(boss, dt); break;
    case 'boss_plants':       _aiPlantsBoss(boss, dt); break;
    case 'boss_chaos':        _aiChaosBoss(boss, dt); break;
    case 'boss_corrupt':      _aiCorruptBoss(boss, dt); break;
    case 'boss_lunaire':
    case 'boss_lunaire_true': _aiLunaireBoss(boss, dt); break;
    case 'boss_serpent':      _aiSerpentBoss(boss, dt); break;
    case 'boss_golem':        _aiGolemBoss(boss, dt); break;
    case 'boss_dragon':       _aiDragonBoss(boss, dt); break;
    default:                  _aiGeneric(boss, dt); break;
  }
}

// ── Shared helpers ────────────────────────────────────────────────────────────
function _approach(boss, speed) {
  const dx = P.x - boss.x;
  boss.vx += (dx > 0 ? 1 : -1) * speed * 0.14;
  boss.vx *= 0.85;
}
function _shoot(boss, speedMult=1, vyOff=0) {
  const dir = boss.facing;
  bossProjectiles.push({ x:boss.x+dir*boss.w/2, y:boss.y-boss.h*0.55,
    vx:dir*(4+boss.phase)*speedMult, vy:vyOff,
    damage:Math.round(boss.damage*0.65), life:130, color:boss.acc, r:8, fromPlayer:false });
}
// Aimed version - snaps to player position at call time, then travels straight
function _shootAt(boss, speedMult=1, spreadAngle=0) {
  const tx = P.x, ty = P.y - P.h * 0.5;
  const dx = tx - boss.x, dy = ty - (boss.y - boss.h * 0.55);
  const dist = Math.sqrt(dx*dx + dy*dy) || 1;
  const spd = (5 + boss.phase * 0.8) * speedMult;
  const angle = Math.atan2(dy, dx) + spreadAngle;
  bossProjectiles.push({ x:boss.x, y:boss.y-boss.h*0.55,
    vx: Math.cos(angle)*spd, vy: Math.sin(angle)*spd,
    damage:Math.round(boss.damage*0.65), life:130, color:boss.acc, r:8, fromPlayer:false });
}
function _shootArc(boss, count, spread, speed, vy=-2) {
  for (let i = 0; i < count; i++) {
    const angle = (-spread/2 + spread/(count-1)*i) * (Math.PI/180);
    bossProjectiles.push({ x:boss.x, y:boss.y-boss.h*0.6,
      vx: Math.cos(angle)*speed*boss.facing, vy: Math.sin(angle)*speed + vy,
      damage:Math.round(boss.damage*0.5), life:120, color:boss.acc, r:6, fromPlayer:false });
  }
}
function _groundSlam(boss) {
  // Wide shockwave projectile hugging the ground
  for (const dir of [-1, 1]) {
    bossProjectiles.push({ x:boss.x, y:boss.y-10,
      vx:dir*7, vy:0,
      damage:Math.round(boss.damage*0.8), life:55, color:boss.acc, r:14,
      fromPlayer:false, isSlam:true });
  }
}
function _dashAt(boss, speed=9) {
  boss.vx = (P.x > boss.x ? 1 : -1) * speed;
}

// ── Fire Boss - aggressive, charges + fire waves + leap ──────────────────────
function _aiFireBoss(boss, dt) {
  _approach(boss, boss.phase >= 2 ? 2.6 : 1.8);
  boss.attackTimer -= dt;

  // Phase 3 rage: glowing + faster cooldowns handled via phase
  const p = boss.phase;
  if (boss.attackTimer > 0) return;

  const patterns = p >= 3 ? 7 : p >= 2 ? 5 : 4;
  boss.attackPattern = (boss.attackPattern + 1) % patterns;

  switch (boss.attackPattern) {
    case 0: // Flame dash + afterburn shot
      _dashAt(boss, p >= 2 ? 10 : 7);
      setTimeout(() => _shootAt(boss, 1.2), 200);
      boss.attackTimer = p >= 3 ? 44 : p >= 2 ? 52 : 62;
      break;
    case 1: // Rising pillar - 3 shots arcing upward from feet
      for (let i = 0; i < 3; i++) {
        setTimeout(() => bossProjectiles.push({ x:boss.x+(i-1)*30, y:boss.y-10,
          vx:(i-1)*1.5*boss.facing, vy:-7+i*1.5, damage:Math.round(boss.damage*0.7),
          life:110, color:boss.acc, r:9, fromPlayer:false }), i*120);
      }
      boss.attackTimer = p >= 2 ? 65 : 85;
      break;
    case 2: // Ground shockwave both directions
      _groundSlam(boss);
      if (p >= 2) setTimeout(() => _groundSlam(boss), 350);
      boss.attackTimer = p >= 3 ? 55 : 80;
      break;
    case 3: // Flame arc spread - wider in phase 2+
      _shootArc(boss, p >= 2 ? 5 : 3, p >= 2 ? 50 : 30, 5, -1.5);
      boss.attackTimer = p >= 2 ? 46 : 62;
      break;
    case 4: // Phase 2: leap + eruption ring on landing
      boss.vy = -14; boss.vx = (P.x > boss.x ? 1 : -1) * 5;
      boss.attackTimer = 85;
      boss._pendingEruption = true;
      break;
    case 5: // Phase 3: meteor rain - 5 shots fired high, curve down
      for (let i = 0; i < 5; i++) {
        setTimeout(() => bossProjectiles.push({
          x: boss.x + (i-2)*60, y: boss.y - 80,
          vx: (i-2)*1.2, vy: -8,
          damage: Math.round(boss.damage*0.85), life:130, color:'#ff3300', r:11, fromPlayer:false,
          _gravity: 0.5 // custom gravity for arc
        }), i*100);
      }
      boss.attackTimer = 70;
      break;
    case 6: // Phase 3: inferno burst - 8-way ring + dash
      _shootArc(boss, 8, 360, 6, 0);
      setTimeout(() => _dashAt(boss, 12), 300);
      boss.attackTimer = 80;
      break;
  }
  // Eruption ring on landing after leap
  if (boss._pendingEruption && boss.onGround) {
    _shootArc(boss, 6, 360, 5, 0);
    _groundSlam(boss);
    boss._pendingEruption = false;
  }
}

// ── Water Boss - tidal surges, whirlpool pulls, mirror clones ────────────────
function _aiWaterBoss(boss, dt) {
  const dx = P.x - boss.x;
  boss.vx += (dx > 0 ? 1 : -1) * 0.07 * (boss.phase >= 2 ? 1.5 : 1);
  boss.vx *= 0.92;
  boss.attackTimer -= dt;
  if (boss.attackTimer > 0) return;

  const p = boss.phase;
  boss.attackPattern = (boss.attackPattern + 1) % (p >= 2 ? 6 : 3);

  switch (boss.attackPattern) {
    case 0: // Tidal burst - 3 shots in staggered rhythm, each aimed when fired
      for (let i = 0; i < 3; i++) {
        setTimeout(() => _shootAt(boss, 1 + i*0.15), i*160);
      }
      boss.attackTimer = 75;
      break;
    case 1: // Rising tide - fan aimed around player
      { const adx=P.x-boss.x, ady=(P.y-P.h*0.5)-boss.y;
        const a0=Math.atan2(ady,adx);
        for (let i=0;i<5;i++) {
          const a=a0+(i-2)*0.18;
          bossProjectiles.push({ x:boss.x, y:boss.y-boss.h*0.5,
            vx:Math.cos(a)*6, vy:Math.sin(a)*6,
            damage:Math.round(boss.damage*0.65), life:120, color:boss.acc, r:8, fromPlayer:false });
        }
      }
      boss.attackTimer = 85;
      break;
    case 2: // Whirlpool blink - teleport + two aimed shots
      boss.x = P.x + (P.x > boss.x ? -160 : 160);
      boss.x = Math.max(boss.arenaLeft+boss.w/2, Math.min(boss.arenaRight-boss.w/2, boss.x));
      boss.facing = P.x > boss.x ? 1 : -1;
      _shootAt(boss, 1.3, -0.18);
      _shootAt(boss, 1.3,  0.18);
      boss.attackTimer = 65;
      break;
    case 3: // Phase 2: undertow - ground sweep both ways
      _groundSlam(boss);
      setTimeout(() => _groundSlam(boss), 500);
      boss.attackTimer = 75;
      break;
    case 4: // Phase 2: mirror waves - shoot from both ends toward center
      for (let i = 0; i < 3; i++) {
        setTimeout(() => {
          bossProjectiles.push({ x:boss.arenaLeft+30, y:boss.y-boss.h*0.5, vx:5, vy:-0.5, damage:Math.round(boss.damage*0.6), life:120, color:boss.acc, r:8, fromPlayer:false });
          bossProjectiles.push({ x:boss.arenaRight-30, y:boss.y-boss.h*0.5, vx:-5, vy:-0.5, damage:Math.round(boss.damage*0.6), life:120, color:boss.acc, r:8, fromPlayer:false });
        }, i*200);
      }
      boss.attackTimer = 80;
      break;
    case 5: // Phase 2: whirlpool burst - 8-way explosion
      _shootArc(boss, 8, 360, 5, 0);
      boss.attackTimer = 95;
      break;
  }
}

// ── Air Boss - aerial, aimed shots, no offscreen, unique storm patterns ───────
function _aiAirBoss(boss, dt) {
  const p = boss.phase;
  const HOVER_Y = GY - 160; // hovers low, just above player's head height

  // ── Wing dash state machine ────────────────────────────────────────────
  if (!boss._dashState) boss._dashState = 'idle'; // 'idle' | 'dash' | 'pullup'
  if (boss._dashTimer === undefined) boss._dashTimer = 0;
  boss._dashTimer = Math.max(0, boss._dashTimer - dt);

  if (boss._dashState === 'dash') {
    // Keep dashing horizontally - no target tracking during dash
    if (boss._dashTimer <= 0) {
      boss._dashState = 'pullup';
      boss._dashTimer = 30; // brief pull-up duration
      boss.vy = -7; // push upward after pass
    }
    // clamp to arena during dash
    boss.vx *= 0.98;
  } else if (boss._dashState === 'pullup') {
    boss.vy -= 0.4; // continue rising briefly
    if (boss._dashTimer <= 0) {
      boss._dashState = 'idle';
      boss.vy = 0;
    }
  }

  // ── Normal float: patrol left-right at hover height, near ground ──────
  if (boss._dashState === 'idle') {
    if (!boss._patrolTarget) boss._patrolTarget = { x: boss.x, timer: 0 };
    boss._patrolTarget.timer -= dt;
    if (boss._patrolTarget.timer <= 0) {
      // Patrol: alternate between player-side and far side, always near ground
      const towardPlayer = Math.random() < 0.55;
      const tx = towardPlayer
        ? Math.max(boss.arenaLeft + 80, Math.min(boss.arenaRight - 80, P.x + (Math.random() - 0.5) * 180))
        : boss.arenaLeft + 80 + Math.random() * (boss.arenaRight - boss.arenaLeft - 160);
      boss._patrolTarget = { x: tx, timer: 100 + Math.random() * 80 };
    }
    const pdx = boss._patrolTarget.x - boss.x;
    boss.vx += pdx * 0.006 * (p >= 2 ? 1.6 : 1.0);
    boss.vx *= 0.88;
    boss.facing = boss.vx > 0 ? 1 : -1;

    // Gently bob at hover height
    const dy = HOVER_Y - boss.y;
    boss.vy += dy * 0.025;
    boss.vy *= 0.80;
  }

  // Hard bounds: stay in arena, stay low (max 300px above ground), never on ground
  if (boss.y > GY - 60)  boss.vy -= 1.5;
  if (boss.y < GY - 340) boss.vy += 1.5;
  boss.x = Math.max(boss.arenaLeft + boss.w/2, Math.min(boss.arenaRight - boss.w/2, boss.x));

  boss.attackTimer -= dt;
  if (boss.attackTimer > 0) return;
  if (boss._dashState !== 'idle') return; // don't fire during dash

  const snapX = P.x, snapY = P.y - P.h / 2;
  const adx = snapX - boss.x, ady = snapY - boss.y;
  const adist = Math.sqrt(adx*adx + ady*ady) || 1;
  const aimAngle = Math.atan2(ady, adx);

  const patterns = p >= 2 ? 7 : 5;
  boss.attackPattern = (boss.attackPattern + 1) % patterns;

  switch (boss.attackPattern) {
    case 0: { // Lightning bolt
      bossProjectiles.push({ x:boss.x, y:boss.y - boss.h*0.4,
        vx:(adx/adist)*9, vy:(ady/adist)*9,
        damage:Math.round(boss.damage*0.85), life:100, color:boss.acc, r:7, fromPlayer:false });
      boss.attackTimer = p >= 2 ? 44 : 58;
      break;
    }
    case 1: { // Storm wall - horizontal spread with gap
      const wallDir = adx > 0 ? 1 : -1;
      for (let i = 0; i < 5; i++) {
        if (i === 2) continue;
        setTimeout(() => bossProjectiles.push({
          x: boss.x, y: boss.y - boss.h*0.5 + (i - 2) * 32,
          vx: wallDir * 7, vy: 0,
          damage: Math.round(boss.damage*0.7), life:110, color:boss.acc, r:8, fromPlayer:false,
        }), i * 60);
      }
      boss.attackTimer = 65;
      break;
    }
    case 2: { // Wing dash - charge horizontally at player, then pull up
      boss._dashState = 'dash';
      boss._dashTimer = 40; // dash duration
      const dashDir = adx > 0 ? 1 : -1;
      boss.vx = dashDir * (p >= 2 ? 17 : 13);
      boss.vy = 0;
      boss.attackTimer = 80; // cooldown after dash finishes
      break;
    }
    case 3: { // Gust fan - 3-shot spread
      for (let i = -1; i <= 1; i++) {
        const a = aimAngle + i * 0.28;
        bossProjectiles.push({ x:boss.x, y:boss.y - boss.h*0.4,
          vx:Math.cos(a)*8, vy:Math.sin(a)*8,
          damage:Math.round(boss.damage*0.65), life:100, color:boss.acc, r:6, fromPlayer:false });
      }
      boss.attackTimer = 60;
      break;
    }
    case 4: { // Double wing dash - two quick passes
      boss._dashState = 'dash';
      boss._dashTimer = 30;
      boss.vx = (adx > 0 ? 1 : -1) * (p >= 2 ? 16 : 12);
      boss.vy = 0;
      // Second dash scheduled after first completes
      setTimeout(() => {
        if (!boss || boss.dead) return;
        boss._dashState = 'dash';
        boss._dashTimer = 30;
        boss.vx = (P.x > boss.x ? 1 : -1) * (p >= 2 ? 16 : 12);
      }, 900);
      boss.attackTimer = 100;
      break;
    }
    case 5: { // Chain lightning - 4 rapid shots (phase 2)
      for (let i = 0; i < 4; i++) {
        setTimeout(() => {
          const cdx = P.x - boss.x, cdy = (P.y - P.h/2) - boss.y;
          const cl = Math.sqrt(cdx*cdx + cdy*cdy) || 1;
          bossProjectiles.push({ x:boss.x, y:boss.y - boss.h*0.4,
            vx:(cdx/cl)*10, vy:(cdy/cl)*10,
            damage:Math.round(boss.damage*0.6), life:90, color:'#aaddff', r:5, fromPlayer:false });
        }, i * 110);
      }
      boss.attackTimer = 70;
      break;
    }
    case 6: { // Storm rain
      for (let i = 0; i < 6; i++) {
        const tx2 = snapX + (Math.random() - 0.5) * 220;
        setTimeout(() => bossProjectiles.push({
          x: tx2, y: boss.y,
          vx: (Math.random() - 0.5) * 1.5, vy: 7,
          damage: Math.round(boss.damage*0.7), life:120, color:'#88ccff', r:8, fromPlayer:false,
        }), i * 130);
      }
      boss.attackTimer = 85;
      break;
    }
  }
}

// ── Plants Boss - roots, spore clouds, thorn walls, vine snaps ───────────────
function _aiPlantsBoss(boss, dt) {
  const dx = P.x - boss.x;
  boss.vx += (dx > 0 ? 1 : -1) * 0.06 * (boss.phase >= 2 ? 1.4 : 1);
  boss.vx *= 0.88;
  boss.attackTimer -= dt;
  if (boss.attackTimer > 0) return;

  const p = boss.phase;
  boss.attackPattern = (boss.attackPattern + 1) % (p >= 2 ? 6 : 4);

  switch (boss.attackPattern) {
    case 0: // Root anchor - stop and fire 3 spore bursts
      boss.vx = 0;
      for (let i = 0; i < 3; i++) {
        setTimeout(() => _shootArc(boss, 3, 35, 4, -2), i*200);
      }
      boss.attackTimer = 90;
      break;
    case 1: // Vine lunge - quick dash + ground slam
      _dashAt(boss, 8);
      setTimeout(() => _groundSlam(boss), 250);
      boss.attackTimer = 70;
      break;
    case 2: // Spore cloud - slow spreading shots upward
      for (let i = 0; i < 5; i++) {
        bossProjectiles.push({ x:boss.x+(i-2)*40, y:boss.y-boss.h*0.6,
          vx:(i-2)*1.2, vy:-5+i*0.5, damage:Math.round(boss.damage*0.55),
          life:140, color:'#66cc44', r:10, fromPlayer:false });
      }
      boss.attackTimer = 80;
      break;
    case 3: // Thorn wall - 4 shots aimed at player in quick succession
      for (let i = 0; i < 4; i++) {
        setTimeout(() => _shootAt(boss, 0.9 + i * 0.1, (i - 1.5) * 0.12), i * 90);
      }
      boss.attackTimer = 75;
      break;
    case 4: // Phase 2: entangle slam - leap toward player + eruption
      boss.vy = -13; boss.vx = (P.x > boss.x ? 1 : -1) * 6;
      boss.attackTimer = 90;
      boss._pendingRootBurst = true;
      break;
    case 5: // Phase 2: overgrowth - double ground slam + spore arc
      _groundSlam(boss);
      setTimeout(() => { _groundSlam(boss); _shootArc(boss, 4, 60, 4.5, -2); }, 450);
      boss.attackTimer = 95;
      break;
  }
  if (boss._pendingRootBurst && boss.onGround) {
    _shootArc(boss, 7, 220, 5, -1);
    _groundSlam(boss);
    boss._pendingRootBurst = false;
  }
}

// ── Chosen of Chaos - erratic, void rifts, reality tears ─────────────────────
function _aiChaosBoss(boss, dt) {
  // Chosen cannot be knocked back at any phase
  boss._noKnockback = true;
  _approach(boss, boss.phase >= 2 ? 2.6 : 2.0);
  boss.attackTimer -= dt;
  if (boss.attackTimer > 0) return;

  const p = boss.phase;
  const total = p >= 3 ? 8 : (p >= 2 ? 5 : 4);
  boss.attackPattern = (boss.attackPattern + 1) % total;

  switch (boss.attackPattern) {
    case 0: // Chaos slash - dash + ground wave
      _dashAt(boss, p >= 2 ? 11 : 8);
      setTimeout(() => _groundSlam(boss), 180);
      boss.attackTimer = p >= 3 ? 14 : p >= 2 ? 28 : 40;
      break;
    case 1: // Void rift - 3 delayed aimed shots in a spread
      for (let i = 0; i < 3; i++) setTimeout(() => _shootAt(boss, 1.2+i*0.1, (i-1)*0.22), i*120);
      boss.attackTimer = p >= 3 ? 12 : p >= 2 ? 26 : 40;
      break;
    case 2: // Reality tear - alternating rapid shots left-right
      for (let i = 0; i < 4; i++) {
        setTimeout(() => bossProjectiles.push({ x:boss.x, y:boss.y-boss.h*0.5,
          vx:(i%2===0?1:-1)*8, vy:-1, damage:Math.round(boss.damage*0.6),
          life:110, color:'#aa44ff', r:7, fromPlayer:false }), i*100);
      }
      boss.attackTimer = p >= 3 ? 12 : p >= 2 ? 28 : 42;
      break;
    case 3: // Chaos blink + ambush shot from behind
      boss.x = P.x + (boss.x < P.x ? -130 : 130);
      boss.x = Math.max(boss.arenaLeft+boss.w/2, Math.min(boss.arenaRight-boss.w/2, boss.x));
      boss.facing = P.x > boss.x ? 1 : -1;
      _shootAt(boss, 1.6);
      boss.attackTimer = p >= 3 ? 10 : p >= 2 ? 24 : 36;
      break;
    case 4: // Phase 2: chaos spiral - arc + dash
      _shootArc(boss, 5, 120, 5.5, -1);
      setTimeout(() => _dashAt(boss, 10), 250);
      boss.attackTimer = p >= 3 ? 14 : 50;
      break;
    case 5: // Phase 3: void eruption - 8-way burst
      _shootArc(boss, 8, 360, 5.5, 0);
      boss.attackTimer = 22;
      break;
    case 6: // Phase 3: triple dash frenzy
      _dashAt(boss, 13);
      setTimeout(() => _dashAt(boss, -11), 280);
      setTimeout(() => _dashAt(boss, 10), 560);
      boss.attackTimer = 18;
      break;
    case 7: // Phase 3: reality collapse - multiple waves + arc
      _groundSlam(boss); setTimeout(() => _groundSlam(boss), 300);
      setTimeout(() => _shootArc(boss, 6, 180, 6, -2), 500);
      boss.attackTimer = 20;
      break;
  }
}

// ── God of Chaos - 4 phases, wing slashes, ground lasers, chaos storm ─────────
function _aiCorruptBoss(boss, dt) {
  const p = boss.phase;

  // Movement: aggressive ground approach, lunges, retreats
  _approach(boss, p >= 4 ? 3.8 : p >= 3 ? 3.0 : p >= 2 ? 2.4 : 1.8);

  // ── Phase 4: open window every 20s - it stops and watches ───────────────
  if (p >= 4) {
    if (boss._openWindowCd === undefined) boss._openWindowCd = 20 * 60;
    if (boss._openWindowTimer === undefined) boss._openWindowTimer = 0;
    boss._openWindowCd = Math.max(0, boss._openWindowCd - dt);
    if (boss._openWindowTimer > 0) {
      boss._openWindowTimer -= dt;
      boss.vx *= 0.85; // drifts to a slow stop
      return;           // no attacks during the open window
    }
    if (boss._openWindowCd <= 0) {
      boss._openWindowTimer = 4 * 60; // 4 seconds of stillness
      boss._openWindowCd   = 20 * 60; // resets 20s after window ends
    }
  }

  // ── Per-frame: telegraph circles countdown → spawn lasers ───────────────
  if (!boss._telegraphs) boss._telegraphs = [];
  boss._telegraphs = boss._telegraphs.filter(t => {
    t.timer -= dt;
    if (t.timer <= 0 && !t.fired) {
      t.fired = true;
      // Laser shoots upward from ground at telegraphed position
      bossProjectiles.push({
        x: t.x, y: GY - 20,
        vx: 0, vy: -24,
        damage: Math.round(boss.damage * 1.3),
        life: 38, color: '#ff2244', r: 16,
        fromPlayer: false, _isLaser: true,
      });
    }
    return t.timer > -8; // linger briefly after firing for visual
  });

  // ── Per-frame: wing slash active hitbox ────────────────────────────────
  if (boss._wingSlash) {
    boss._wingSlash.timer -= dt;
    const wdx = Math.abs(P.x - boss.x);
    const wdy = Math.abs((P.y - P.h/2) - (boss.y - boss.h/2));
    if (wdx < boss.w * 0.9 && wdy < boss.h * 0.8 && P.postHitInvince <= 0 && !P.parrying) {
      _bossHitPlayer({ damage: boss._wingSlash.damage });
    }
    if (boss._wingSlash.timer <= 0) boss._wingSlash = null;
  }

  // ── Per-frame: pending slam on landing ─────────────────────────────────
  if (boss._pendingSlam && boss.onGround) {
    _groundSlam(boss);
    boss._pendingSlam = false;
  }

  boss.attackTimer -= dt;
  if (boss.attackTimer > 0) return;

  // Snapshot player position for aimed attacks (aim when decided, not when fired)
  const snapX = P.x, snapY = P.y - P.h / 2;
  const adx = snapX - boss.x;
  const ady = snapY - (boss.y - boss.h / 2);
  const adist = Math.sqrt(adx * adx + ady * ady) || 1;

  const total = p >= 4 ? 11 : p >= 3 ? 9 : p >= 2 ? 7 : 5;
  boss.attackPattern = (boss.attackPattern + 1) % total;

  switch (boss.attackPattern) {

    // ── PHASE 1+ ────────────────────────────────────────────────────────
    case 0: { // Wing slash - burst toward player, wide melee arc
      boss.vx = (adx > 0 ? 1 : -1) * (p >= 3 ? 17 : p >= 2 ? 14 : 12);
      boss._wingSlash = { timer: 22, damage: Math.round(boss.damage * 1.5) };
      boss.attackTimer = p >= 3 ? 42 : p >= 2 ? 50 : 60;
      break;
    }
    case 1: { // Aimed void orb - heavy, slow, aimed at snapshot position
      const spd = 4.5 + p * 0.4;
      bossProjectiles.push({
        x: boss.x, y: boss.y - boss.h * 0.5,
        vx: (adx / adist) * spd, vy: (ady / adist) * spd,
        damage: Math.round(boss.damage * 0.95), life: 170,
        color: '#dd1133', r: 16, fromPlayer: false, _gravity: 0.08,
      });
      boss.attackTimer = p >= 3 ? 42 : 56;
      break;
    }
    case 2: { // Ground laser - 2 telegraph circles near player, then beams erupt
      const offsets = p >= 3 ? [-110, 0, 110] : [-90, 90];
      for (const ox of offsets) {
        const tx = Math.max(boss.arenaLeft + 40, Math.min(boss.arenaRight - 40, snapX + ox));
        bossProjectiles.push({ // visual only - the circle warning
          x: tx, y: GY - 4,
          vx: 0, vy: 0,
          damage: 0, life: 85, color: '#ff5533', r: p >= 3 ? 22 : 18,
          fromPlayer: false, _isTelegraph: true,
        });
        boss._telegraphs.push({ x: tx, timer: 78, fired: false });
      }
      boss.attackTimer = p >= 3 ? 62 : 78;
      break;
    }
    case 3: { // Chaos fan - 3 aimed shots spread around player
      for (let i = -1; i <= 1; i++) {
        const angle = Math.atan2(ady, adx) + i * 0.25;
        const spd2 = 7 + p;
        bossProjectiles.push({
          x: boss.x, y: boss.y - boss.h * 0.5,
          vx: Math.cos(angle) * spd2, vy: Math.sin(angle) * spd2,
          damage: Math.round(boss.damage * 0.65), life: 115,
          color: '#cc1133', r: 9, fromPlayer: false,
        });
      }
      boss.attackTimer = p >= 3 ? 45 : 60;
      break;
    }
    case 4: { // Void leap - jump at player, slam on landing
      boss.vy = -15;
      boss.vx = (adx > 0 ? 1 : -1) * 8;
      boss._pendingSlam = true;
      boss.attackTimer = p >= 3 ? 50 : 68;
      break;
    }

    // ── PHASE 2+ ────────────────────────────────────────────────────────
    case 5: { // Blink strike - teleport behind player, then wing slash
      const bx = snapX + (adx > 0 ? -80 : 80);
      boss.x = Math.max(boss.arenaLeft + boss.w/2, Math.min(boss.arenaRight - boss.w/2, bx));
      boss.y = Math.min(boss.y, GY);
      boss.vx = (adx > 0 ? 1 : -1) * 15;
      boss._wingSlash = { timer: 20, damage: Math.round(boss.damage * 1.7) };
      boss.attackTimer = p >= 3 ? 48 : 62;
      break;
    }
    case 6: { // Triple ground laser - 3 circles spread across arena
      const lPositions = [snapX - 160, snapX, snapX + 160];
      for (const tx of lPositions) {
        const clampedTx = Math.max(boss.arenaLeft + 40, Math.min(boss.arenaRight - 40, tx));
        bossProjectiles.push({
          x: clampedTx, y: GY - 4, vx: 0, vy: 0,
          damage: 0, life: 82, color: '#ff3322', r: 20,
          fromPlayer: false, _isTelegraph: true,
        });
        boss._telegraphs.push({ x: clampedTx, timer: 74, fired: false });
      }
      boss.attackTimer = p >= 3 ? 68 : 82;
      break;
    }

    // ── PHASE 3+ ────────────────────────────────────────────────────────
    case 7: { // Chaos storm - 5 rapid shots, each aimed at player's position AT THAT MOMENT
      for (let i = 0; i < 5; i++) {
        const capturedX = snapX, capturedY = snapY;
        setTimeout(() => {
          const sdx = capturedX - boss.x, sdy = capturedY - (boss.y - boss.h/2);
          const sl = Math.sqrt(sdx*sdx + sdy*sdy) || 1;
          const jitter = (Math.random() - 0.5) * 0.35;
          bossProjectiles.push({
            x: boss.x, y: boss.y - boss.h * 0.5,
            vx: (sdx/sl) * 9 + jitter, vy: (sdy/sl) * 9 + jitter,
            damage: Math.round(boss.damage * 0.7), life: 110,
            color: '#ff1144', r: 8, fromPlayer: false,
          });
        }, i * 95);
      }
      boss.attackTimer = 72;
      break;
    }
    case 8: { // Void tear - 8-way omnidirectional burst + immediate wing charge
      _shootArc(boss, 8, 360, 7.5, 0);
      setTimeout(() => {
        boss.vx = (P.x > boss.x ? 1 : -1) * 16;
        boss._wingSlash = { timer: 20, damage: Math.round(boss.damage * 1.4) };
      }, 280);
      boss.attackTimer = 80;
      break;
    }

    // ── PHASE 4+ ────────────────────────────────────────────────────────
    case 9: { // Chaos frenzy - wing slash into player + 3 aimed trailing shots
      boss.vx = (adx > 0 ? 1 : -1) * 17;
      boss._wingSlash = { timer: 18, damage: Math.round(boss.damage * 1.6) };
      for (let i = 0; i < 3; i++) {
        const cx = snapX, cy = snapY;
        setTimeout(() => {
          const fdx = cx - boss.x, fdy = cy - (boss.y - boss.h/2);
          const fl = Math.sqrt(fdx*fdx + fdy*fdy) || 1;
          bossProjectiles.push({
            x: boss.x, y: boss.y - boss.h * 0.5,
            vx: (fdx/fl) * 10, vy: (fdy/fl) * 10,
            damage: Math.round(boss.damage * 0.75), life: 110,
            color: '#ff0033', r: 10, fromPlayer: false,
          });
        }, i * 130 + 180);
      }
      boss.attackTimer = 65;
      break;
    }
    case 10: { // Annihilation - 4 lasers flanking player + chaos spread
      const aPos = [snapX - 210, snapX - 70, snapX + 70, snapX + 210];
      for (const tx of aPos) {
        const clampedTx = Math.max(boss.arenaLeft + 40, Math.min(boss.arenaRight - 40, tx));
        bossProjectiles.push({
          x: clampedTx, y: GY - 4, vx: 0, vy: 0,
          damage: 0, life: 80, color: '#ff2200', r: 24,
          fromPlayer: false, _isTelegraph: true,
        });
        boss._telegraphs.push({ x: clampedTx, timer: 72, fired: false });
      }
      const cx2 = snapX, cy2 = snapY;
      setTimeout(() => {
        const angle0 = Math.atan2(cy2 - (boss.y - boss.h/2), cx2 - boss.x);
        for (let i = 0; i < 6; i++) {
          const a = angle0 + (i / 6) * Math.PI * 2;
          bossProjectiles.push({
            x: boss.x, y: boss.y - boss.h * 0.5,
            vx: Math.cos(a) * 8, vy: Math.sin(a) * 8,
            damage: Math.round(boss.damage * 0.6), life: 120,
            color: '#ff2244', r: 8, fromPlayer: false,
          });
        }
      }, 380);
      boss.attackTimer = 90;
      break;
    }
  }
}

// ── Lunaire - elegant, evasive, moon-powered ─────────────────────────────────
function _aiLunaireBoss(boss, dt) {
  const p = boss.phase;

  // ── Init persistent state ───────────────────────────────────────────────
  if (boss._lunaireShieldCd   === undefined) boss._lunaireShieldCd   = 0;
  if (boss._lunairePauseCd    === undefined) boss._lunairePauseCd    = 0;
  if (boss._lunairePauseTimer === undefined) boss._lunairePauseTimer = 0;
  if (boss._moonfields        === undefined) boss._moonfields        = [];
  if (boss._moonFieldCd       === undefined) boss._moonFieldCd       = 0;

  boss._lunaireShieldCd   = Math.max(0, boss._lunaireShieldCd   - dt);
  boss._lunairePauseCd    = Math.max(0, boss._lunairePauseCd    - dt);
  boss._moonFieldCd       = Math.max(0, boss._moonFieldCd       - dt);

  // ── Lunar shield: absorbs next hit every 30s ────────────────────────────
  if (boss._lunaireShieldCd <= 0 && !boss._shielded) {
    boss._shielded = true;
    boss._lunaireShieldCd = 30 * 60; // 30 seconds in frames
  }

  // ── Moonfield spawning ──────────────────────────────────────────────────
  // Phase 1+2: deliberate placement near player; phase 3: random
  if (boss._moonFieldCd <= 0) {
    const fieldX = p >= 3
      ? boss.arenaLeft + Math.random() * (boss.arenaRight - boss.arenaLeft)
      : P.x + (Math.random() - 0.5) * 120;
    boss._moonfields.push({ x: fieldX, life: 8 * 60 }); // 8 seconds
    boss._moonFieldCd = p >= 3 ? 80 : p >= 2 ? 150 : 240;
  }
  boss._moonfields = boss._moonfields.filter(f => {
    f.life -= dt;
    // Slow player if standing in field
    if (Math.abs(P.x - f.x) < 50) P.vx *= 0.92;
    return f.life > 0;
  });

  // ── Hesitation pause (phase 1 and 2 only) ──────────────────────────────
  if (boss._lunairePauseTimer > 0) {
    boss._lunairePauseTimer -= dt;
    boss.vx *= 0.9;
    return; // completely frozen during pause
  }
  if (p <= 2 && boss._lunairePauseCd <= 0) {
    boss._lunairePauseTimer = p === 1 ? 90 : 50; // 1.5s p1, 0.83s p2
    boss._lunairePauseCd = p === 1 ? 7 * 60 : 5 * 60;
    return;
  }

  // ── Movement ────────────────────────────────────────────────────────────
  const dx = P.x - boss.x;
  const targetDist = p >= 3 ? 120 : 160;
  if (Math.abs(dx) < targetDist) boss.vx -= (dx > 0 ? 1 : -1) * 0.18;
  else boss.vx += (dx > 0 ? 1 : -1) * (p >= 3 ? 0.14 : 0.1);
  boss.vx *= 0.88;

  boss.attackTimer -= dt;
  if (boss.attackTimer > 0) return;

  // ── Attack patterns per phase ───────────────────────────────────────────
  if (p === 1) {
    // Phase 1: deliberate, hesitant. 3 patterns, slow cooldowns
    boss.attackPattern = (boss.attackPattern + 1) % 3;
    switch (boss.attackPattern) {
      case 0: // Slow moonshot arc - telegraphed
        _shootArc(boss, 3, 25, 4.0, -2.5);
        boss.attackTimer = 70; break;
      case 1: // Gentle phase dash
        boss.vx = (P.x > boss.x ? 1 : -1) * 9;
        boss.vy = -7;
        boss.attackTimer = 80; break;
      case 2: // Crescent burst - moderate spread
        _shootArc(boss, 5, 65, 4.5, -2);
        boss.attackTimer = 85; break;
    }
  } else if (p === 2) {
    // Phase 2: faster, more dangerous, no longer holding back
    boss.attackPattern = (boss.attackPattern + 1) % 5;
    switch (boss.attackPattern) {
      case 0: // Fast moonshot burst
        _shootArc(boss, 4, 30, 5.5, -2.5);
        boss.attackTimer = 44; break;
      case 1: // Teleport dash - unpredictable
        boss.x = P.x + (boss.x < P.x ? -150 : 150);
        boss.x = Math.max(boss.arenaLeft + boss.w/2, Math.min(boss.arenaRight - boss.w/2, boss.x));
        boss.facing = P.x > boss.x ? 1 : -1;
        _shootAt(boss, 1.5);
        boss.attackTimer = 40; break;
      case 2: // Lunar barrage - aimed rapid fire
        for (let i = 0; i < 6; i++) setTimeout(() => { if (!boss.dead) _shootAt(boss, 1.3, (i%2===0?-0.18:0.18)); }, i*80);
        boss.attackTimer = 48; break;
      case 3: // Wide crescent sweep
        _shootArc(boss, 7, 100, 5, -1.5);
        boss.attackTimer = 42; break;
      case 4: // Full moon burst
        _shootArc(boss, 10, 360, 5, 0);
        boss.attackTimer = 55; break;
    }
  } else {
    // Phase 3: erratic, overlapping, emotional. Cannot be knocked back.
    boss._noKnockback = true;
    boss.attackPattern = (boss.attackPattern + 1) % 6;
    switch (boss.attackPattern) {
      case 0: // Blanket spread - covers half the arena
        _shootArc(boss, 8, 160, 5.5, -2);
        boss.attackTimer = 18; break;
      case 1: // Rapid teleport + point-blank shot
        boss.x = P.x + (Math.random() < 0.5 ? -80 : 80);
        boss.x = Math.max(boss.arenaLeft + boss.w/2, Math.min(boss.arenaRight - boss.w/2, boss.x));
        boss.facing = P.x > boss.x ? 1 : -1;
        setTimeout(() => { if (!boss.dead) _shootAt(boss, 1.8); }, 80);
        setTimeout(() => { if (!boss.dead) _shootAt(boss, 1.8, 0.3); }, 180);
        boss.attackTimer = 20; break;
      case 2: // Full moon collapse
        _shootArc(boss, 12, 360, 5.5, 0);
        boss.attackTimer = 22; break;
      case 3: // Lunar sweep across full arena
        for (let i = 0; i < 5; i++) {
          setTimeout(() => {
            if (boss.dead) return;
            bossProjectiles.push({ x:boss.x, y:boss.y-boss.h*0.5,
              vx:(i-2)*3.5, vy:-3+i*0.8,
              damage:Math.round(boss.damage*0.75), life:100, color:'#c8d8ff', r:8, fromPlayer:false });
          }, i*60);
        }
        boss.attackTimer = 18; break;
      case 4: // Double barrage
        for (let i = 0; i < 8; i++) setTimeout(() => { if (!boss.dead) _shootAt(boss, 1.4, (i%3===0?0.25:i%3===1?-0.25:0)); }, i*55);
        boss.attackTimer = 24; break;
      case 5: // Erratic dash chain
        boss.vx = (P.x > boss.x ? 1 : -1) * 14;
        boss.vy = -10;
        setTimeout(() => { if (!boss.dead) { boss.vx = -(P.x > boss.x ? 1 : -1) * 12; boss.vy = -8; } }, 350);
        boss.attackTimer = 20; break;
    }
  }
}

// ── Ancient Serpent - forces repositioning, punishes camping ─────────────────
function _aiSerpentBoss(boss, dt) {
  const p = boss.phase;

  // ── Retreat state: boss slithers to opposite wall before charging ────────
  if (!boss._serpentState) boss._serpentState = 'hunt';
  if (boss._retreatTimer === undefined) boss._retreatTimer = 0;
  boss._retreatTimer = Math.max(0, boss._retreatTimer - dt);

  if (boss._serpentState === 'retreat') {
    // Sprint to the far wall
    const target = boss._retreatTarget;
    const dx = target - boss.x;
    boss.vx += (dx > 0 ? 1 : -1) * 1.8;
    boss.vx *= 0.88;
    if (Math.abs(dx) < 40 || boss._retreatTimer <= 0) {
      boss._serpentState = 'hunt';
      boss._coilReady = true; // next charge is a full-arena dash
    }
    boss.attackTimer -= dt;
    // Still fires opportunistic spits during retreat
    if (boss.attackTimer <= 0) {
      _shootAt(boss, 1.0);
      boss.attackTimer = 45;
    }
    return;
  }

  // ── Normal hunt movement - keeps distance, never lingers on top of player ─
  const dx = P.x - boss.x;
  const absDx = Math.abs(dx);

  // Minimum keep-distance: if player is too close, push back
  const MIN_DIST = 80;
  if (absDx < MIN_DIST) {
    boss.vx += (dx > 0 ? -1 : 1) * 0.9; // actively back away
  } else {
    boss.vx += (dx > 0 ? 1 : -1) * (p >= 2 ? 0.22 : 0.16);
  }
  boss.vx *= 0.86;

  boss.attackTimer -= dt;
  if (boss.attackTimer > 0) return;

  const total = p >= 2 ? 7 : 4;
  boss.attackPattern = (boss.attackPattern + 1) % total;

  switch (boss.attackPattern) {

    case 0: { // Coil charge - retreats then dashes full width
      if (boss._coilReady) {
        // Already at wall - dash straight across
        boss._coilReady = false;
        _dashAt(boss, p >= 2 ? 16 : 13);
        // Drop ground poison in wake
        setTimeout(() => { if (!boss.dead) _groundSlam(boss); }, 180);
        boss.attackTimer = p >= 2 ? 50 : 65;
      } else {
        // Retreat to far wall first
        boss._serpentState = 'retreat';
        boss._retreatTarget = P.x > boss.x
          ? boss.arenaLeft + 60   // player on right, go left
          : boss.arenaRight - 60; // player on left, go right
        boss._retreatTimer = 80;
        boss.attackTimer = 90;
      }
      break;
    }

    case 1: { // Venom spit - aimed directly at player
      _shootAt(boss, 1.2);
      boss.attackTimer = p >= 2 ? 38 : 52;
      break;
    }

    case 2: { // Ground slam - wide shockwave both directions
      _groundSlam(boss);
      boss.attackTimer = p >= 2 ? 45 : 60;
      break;
    }

    case 3: { // Tail whip - short ranged blast BEHIND the boss (punishes flanking)
      const behindDir = -boss.facing;
      bossProjectiles.push({
        x: boss.x + behindDir * boss.w * 0.6,
        y: boss.y - boss.h * 0.4,
        vx: behindDir * 8, vy: -1.5,
        damage: Math.round(boss.damage * 0.9),
        life: 80, color: boss.acc, r: 10, fromPlayer: false,
      });
      boss.attackTimer = 55;
      break;
    }

    case 4: { // Phase 2: venom arc - fan aimed around player
      _shootArc(boss, 4, 45, 6, -1.5);
      boss.attackTimer = 55;
      break;
    }

    case 5: { // Phase 2: double ground slam + reposition
      _groundSlam(boss);
      setTimeout(() => { if (!boss.dead) _groundSlam(boss); }, 350);
      // Force a retreat after to deny camping the same spot
      setTimeout(() => {
        if (!boss.dead) {
          boss._serpentState = 'retreat';
          boss._retreatTarget = P.x > boss.x ? boss.arenaLeft + 80 : boss.arenaRight - 80;
          boss._retreatTimer = 60;
        }
      }, 500);
      boss.attackTimer = 85;
      break;
    }

    case 6: { // Phase 2: venom pool - drops a slow spread beneath player
      for (let i = 0; i < 3; i++) {
        setTimeout(() => {
          if (boss.dead) return;
          bossProjectiles.push({
            x: P.x + (i - 1) * 30, y: boss.y - boss.h * 0.5,
            vx: (i - 1) * 0.8, vy: 5,
            damage: Math.round(boss.damage * 0.7),
            life: 100, color: '#44aa22', r: 11, fromPlayer: false,
          });
        }, i * 150);
      }
      boss.attackTimer = 70;
      break;
    }
  }
}

// ── Ancient Golem - slow but devastating, telegraphed ────────────────────────
function _aiGolemBoss(boss, dt) {
  const p = boss.phase;

  // ── Blocking state: raises guard for 1.5s between attacks (~20% of the time)
  if (boss._blockTimer === undefined) boss._blockTimer = 0;
  if (boss._blockCd    === undefined) boss._blockCd    = 120; // first block after 2s
  boss._blockCd    = Math.max(0, boss._blockCd - dt);
  boss._blockTimer = Math.max(0, boss._blockTimer - dt);
  boss._blocking   = boss._blockTimer > 0;

  if (boss._blockCd <= 0 && !boss._blocking) {
    boss._blocking   = true;
    boss._blockTimer = 90;  // blocks for 1.5s
    boss._blockCd    = p >= 2 ? 180 : 280; // faster cycling in phase 2
  }

  // Very slow approach, speeds up in phase 2
  const dx = P.x - boss.x;
  boss.vx += (dx > 0 ? 1 : -1) * 0.05 * (p >= 2 ? 1.6 : 1);
  boss.vx *= 0.90;

  boss.attackTimer -= dt;
  if (boss.attackTimer > 0 || boss._blocking) return; // no attacks while blocking

  boss.attackPattern = (boss.attackPattern + 1) % (p >= 2 ? 5 : 3);

  switch (boss.attackPattern) {
    case 0: { // Fist slam - massive ground shockwave
      _groundSlam(boss);
      setTimeout(() => { if (!boss.dead) _groundSlam(boss); }, 300);
      boss.attackTimer = p >= 2 ? 60 : 80;
      break;
    }
    case 1: { // Stone shot - slow heavy projectile
      bossProjectiles.push({ x:boss.x, y:boss.y-boss.h*0.5,
        vx:boss.facing*3.5, vy:-1, damage:Math.round(boss.damage*1.1),
        life:150, color:boss.acc, r:14, fromPlayer:false });
      boss.attackTimer = p >= 2 ? 55 : 72;
      break;
    }
    case 2: { // Charge stomp
      _dashAt(boss, p >= 2 ? 8 : 5);
      boss.attackTimer = p >= 2 ? 65 : 85;
      break;
    }
    case 3: { // Phase 2: rune burst - 6-way spread + shockwave
      _shootArc(boss, 6, 220, 5, 0);
      setTimeout(() => { if (!boss.dead) _groundSlam(boss); }, 400);
      boss.attackTimer = 75;
      break;
    }
    case 4: { // Phase 2: stone rain - drops 4 heavy shots from above player
      for (let i = 0; i < 4; i++) {
        setTimeout(() => {
          if (boss.dead) return;
          bossProjectiles.push({
            x: P.x + (i-1.5)*40, y: 0,
            vx: (i-1.5)*0.5, vy: 7,
            damage: Math.round(boss.damage*0.85),
            life: 130, color: boss.acc, r: 12, fromPlayer:false,
            _gravity: 0.3,
          });
        }, i*160);
      }
      boss.attackTimer = 80;
      break;
    }
  }
}

// ── Corrupted Dragon - aerial aggressor, breath patterns ─────────────────────
function _aiDragonBoss(boss, dt) {
  const p = boss.phase;
  const FLOOR_Y = 780; // dungeon_air floor
  const HOVER_Y = FLOOR_Y - 180; // hovers low over the nest floor

  // ── Wing dash state machine ────────────────────────────────────────────
  if (!boss._dashState) boss._dashState = 'idle';
  if (boss._dashTimer === undefined) boss._dashTimer = 0;
  boss._dashTimer = Math.max(0, boss._dashTimer - dt);

  if (boss._dashState === 'dash') {
    boss.vx *= 0.98;
    if (boss._dashTimer <= 0) {
      boss._dashState = 'pullup';
      boss._dashTimer = 25;
      boss.vy = -6;
    }
  } else if (boss._dashState === 'pullup') {
    boss.vy -= 0.35;
    if (boss._dashTimer <= 0) {
      boss._dashState = 'idle';
      boss.vy = 0;
    }
  }

  // ── Normal float: low patrol across nest ──────────────────────────────
  if (boss._dashState === 'idle') {
    if (!boss._patrolTarget) boss._patrolTarget = { x: boss.x, timer: 0 };
    boss._patrolTarget.timer -= dt;
    if (boss._patrolTarget.timer <= 0) {
      const towardPlayer = Math.random() < 0.50;
      const tx = towardPlayer
        ? Math.max(boss.arenaLeft + 80, Math.min(boss.arenaRight - 80, P.x + (Math.random() - 0.5) * 200))
        : boss.arenaLeft + 80 + Math.random() * (boss.arenaRight - boss.arenaLeft - 160);
      boss._patrolTarget = { x: tx, timer: 90 + Math.random() * 90 };
    }
    const pdx = boss._patrolTarget.x - boss.x;
    boss.vx += pdx * 0.007 * (p >= 2 ? 1.5 : 1.0);
    boss.vx *= 0.87;
    boss.facing = boss.vx > 0 ? 1 : -1;

    // Gentle bob at hover height
    const dy = HOVER_Y - boss.y;
    boss.vy += dy * 0.028;
    boss.vy *= 0.78;
  }

  // Clamp: never on ground, never higher than 300px above floor
  if (boss.y > FLOOR_Y - 55)    boss.vy -= 1.8;
  if (boss.y < FLOOR_Y - 340)   boss.vy += 1.8;
  boss.x = Math.max(boss.arenaLeft + boss.w/2, Math.min(boss.arenaRight - boss.w/2, boss.x));

  boss.attackTimer -= dt;
  if (boss.attackTimer > 0) return;
  if (boss._dashState !== 'idle') return;

  const snapX = P.x, snapY = P.y - P.h / 2;
  const adx = snapX - boss.x, ady = snapY - boss.y;
  const adist = Math.sqrt(adx * adx + ady * ady) || 1;
  const aimAngle = Math.atan2(ady, adx);

  const total = p >= 3 ? 7 : p >= 2 ? 5 : 4;
  boss.attackPattern = (boss.attackPattern + 1) % total;

  switch (boss.attackPattern) {
    case 0: { // Breath shot aimed at player
      bossProjectiles.push({ x: boss.x, y: boss.y - boss.h * 0.5,
        vx: (adx / adist) * 8, vy: (ady / adist) * 8,
        damage: Math.round(boss.damage * 0.85), life: 120,
        color: boss.acc, r: 10, fromPlayer: false });
      boss.attackTimer = 55;
      break;
    }
    case 1: { // Triple breath fan
      for (let i = -1; i <= 1; i++) {
        const a = aimAngle + i * 0.22;
        bossProjectiles.push({ x: boss.x, y: boss.y - boss.h * 0.5,
          vx: Math.cos(a) * 7.5, vy: Math.sin(a) * 7.5,
          damage: Math.round(boss.damage * 0.7), life: 115,
          color: boss.acc, r: 8, fromPlayer: false });
      }
      boss.attackTimer = 55;
      break;
    }
    case 2: { // Wing dash - charge at player then pull up
      boss._dashState = 'dash';
      boss._dashTimer = 36;
      boss.vx = (adx > 0 ? 1 : -1) * (p >= 2 ? 16 : 13);
      boss.vy = 2; // slight downward angle on pass
      boss.attackTimer = 80;
      break;
    }
    case 3: { // Wing dash + breath on pass
      boss._dashState = 'dash';
      boss._dashTimer = 36;
      boss.vx = (adx > 0 ? 1 : -1) * (p >= 2 ? 15 : 12);
      boss.vy = 1;
      // Fire breath mid-dash
      setTimeout(() => {
        if (!boss || boss.dead) return;
        const cdx = P.x - boss.x, cdy = (P.y - P.h/2) - boss.y;
        const cl = Math.sqrt(cdx*cdx + cdy*cdy) || 1;
        bossProjectiles.push({ x: boss.x, y: boss.y - boss.h * 0.5,
          vx: (cdx/cl)*9, vy: (cdy/cl)*9,
          damage: Math.round(boss.damage*0.8), life:110, color:boss.acc, r:9, fromPlayer:false });
      }, 300);
      boss.attackTimer = 85;
      break;
    }
    case 4: { // Scatter burst - fan of 5 (phase 2+)
      for (let i = 0; i < 5; i++) {
        const a = aimAngle + (i - 2) * 0.2;
        bossProjectiles.push({ x: boss.x, y: boss.y - boss.h * 0.5,
          vx: Math.cos(a) * 6.5, vy: Math.sin(a) * 6.5,
          damage: Math.round(boss.damage * 0.6), life: 110,
          color: boss.acc, r: 7, fromPlayer: false });
      }
      boss.attackTimer = 70;
      break;
    }
    case 5: { // Corruption spiral outburst (phase 2+)
      _shootArc(boss, 6, 360, 5, 0);
      boss.attackTimer = 80;
      break;
    }
    case 6: { // Frenzy - 4 rapid fresh-aimed shots (phase 3)
      for (let i = 0; i < 4; i++) {
        setTimeout(() => {
          const cdx = P.x - boss.x, cdy = (P.y - P.h/2) - boss.y;
          const cl = Math.sqrt(cdx*cdx + cdy*cdy) || 1;
          bossProjectiles.push({ x: boss.x, y: boss.y - boss.h * 0.5,
            vx: (cdx/cl) * 9, vy: (cdy/cl) * 9,
            damage: Math.round(boss.damage * 0.65), life: 110,
            color: boss.acc, r: 8, fromPlayer: false });
        }, i * 100);
      }
      boss.attackTimer = 85;
      break;
    }
  }
}

// ── Generic fallback ──────────────────────────────────────────────────────────
function _aiGeneric(boss, dt) {
  _approach(boss, boss.phase >= 2 ? 2.8 : 2.0);
  boss.attackTimer -= dt;
  if (boss.attackTimer > 0) return;
  boss.attackTimer = boss.phase >= 2 ? 55 : 75;
  boss.attackPattern = (boss.attackPattern + 1) % 3;
  if (boss.attackPattern === 0) _dashAt(boss);
  else if (boss.attackPattern === 1) _shootAt(boss);
  else { boss.vy = -12; boss.vx = (P.x > boss.x ? 1 : -1) * 4; }
}

function _bossHitPlayer(source) {
  if(P.postHitInvince>0||P.invincible>0) return;
  const dr = getDamageReduction();
  const dmg = Math.round((source.damage||15) * (1-dr));
  P.hp = Math.max(0, P.hp-dmg);
  P.postHitInvince = 60; P.hpFlash = 14;
  P.vx=(P.x<source.x?-1:1)*5; P.vy=-6;
  if(P.hp<=0&&!P.dead){ P.dead=true; P.deathX=P.x; P.deathY=P.y; }
}

export function hitBoss(boss, damage) {
  if (!boss || boss.dead || boss.state==='intro') return;

  // ── Lunaire lunar shield: absorbs one hit, fires a weak projectile back ──
  if (boss._shielded) {
    boss._shielded = false;
    // Reflect a weak moonlight shard back at the player's last position
    bossProjectiles.push({
      x: boss.x, y: boss.y - boss.h * 0.5,
      vx: (P.x < boss.x ? -1 : 1) * 6, vy: -3,
      damage: Math.round(boss.damage * 0.4),
      life: 80, color: '#c8d8ff', r: 7, fromPlayer: false,
    });
    return; // damage fully absorbed
  }

  // ── Golem block: absorbs hit entirely + hard knockback on player ─────────
  if (boss.id === 'boss_golem' && boss._blocking) {
    // Player hit the golem while it's blocking - knockback player hard
    P.vx = (P.x < boss.x ? -1 : 1) * 14;
    P.vy = -7;
    P.postHitInvince = 20;
    return; // zero damage
  }

  boss.currentHp = Math.max(0, boss.currentHp - damage);
  if (boss.currentHp<=0) {
    boss.dead=true; boss.state='dead';
    FLAGS.bossKilled[boss.flagKey]=true;
    FLAGS.markZoneCleared(State.currentZoneId);
    _openGates(State.currentZoneId);

    // Fire post-death speech as dialogue (cutscene is delayed until dialogue clears in main.js)
    const def = BOSS_DEFS[boss.id];
    if (def && def.postDeathLines && def.postDeathLines.length > 0) {
      State.dialogue = {
        lines: def.postDeathLines.map(l => l.text),
        index: 0,
        speaker: def.postDeathLines[0].speaker,
        _multiSpeaker: def.postDeathLines,
      };
    }

    // Elemental bosses drop a head on the ground to be picked up manually
    const HEAD_DROPS = {
      boss_fire: 'head_fire', boss_water: 'head_water',
      boss_air: 'head_air', boss_plants: 'head_plants',
    };
    if (HEAD_DROPS[boss.id]) {
      State.pendingHeadDrop = { itemId: HEAD_DROPS[boss.id], x: boss.x, y: P.y };
    } else if (boss.dropItem) {
      State.pendingDrop = boss.dropItem;
    }

    if (boss.isFinal) {
      if (FLAGS.hasTrueEnding) {
        State.pendingFinalCutscene = 'true_path';
      } else {
        State.pendingFinalCutscene = 'bad';
      }
    }
    if (boss.isTrueFinal) {
      State.pendingFinalCutscene = 'true';
    }
  }
}

// Called when player dies during a boss fight - boss resets to full health for a fresh encounter
export function resetBossForRespawn(boss) {
  if (!boss || boss.dead) return null;
  // Mark the def so next trigger skips all dialogue (no omen, no pre-fight)
  const def = BOSS_DEFS[boss.id];
  if (def) {
    def._warned        = true;
    def._preFightDone  = true;
    def._spawnTimer    = 9999;
  }
  // Keep player locked inside until they walk back in and re-trigger
  // (bossRoomSpawn is inside the arena so they're already past the threshold)
  State.dungeonBossLockX = null;
  State.bossRoomLocked = false;
  return null;
}

// Called on zone transition to reset per-visit state
export function resetBossWarnings() {
  for (const def of Object.values(BOSS_DEFS)) {
    def._warned = false;
    def._strangerWarned = false;
    def._preFightDone = false;
    def._spawnReady = false;
    def._spawnTimer = 0;
  }
}
