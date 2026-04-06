// npcs.js - NPC definitions, interaction logic, dialogue triggers
import { P, State } from './state.js';
import { FLAGS } from './gameflags.js';
import { pickupItem } from './items.js';
import { isInteract } from './input.js';

// Floor level for NPC placement (GY = 700, minus character half-height ~44)
const NPC_Y = 656;

export const ZONE_NPCS = {
  cathedral: [
    {
      id: 'lunaire_cathedral',
      x: 800, y: NPC_Y,
      w: 28, h: 48,
      color: '#0a0a20', accent: '#ddeeff',
      name: 'Lunaire',
      getDialogue() {
        if (FLAGS.lunaireStage === 0) {
          FLAGS.lunaireStage = 1;
          return [
            "You found this place on your own. I am not sure if that is courage or something I do not have a word for yet.",
            "The Cathedral was neutral ground once. A meeting place for the five elemental spirits, no element held power here over any other.",
            "Les Briseurs chose it for the ritual for exactly that reason. They thought the balance would make the summoning cleaner.",
            "It did not.",
            "...",
            "I was here when it happened. I have been here since.",
            "You have the look of someone who does not yet know how much this is going to cost them.",
            "I hope I am wrong about that.",
          ];
        } else if (FLAGS.lunaireStage === 1) {
          return [
            "Still moving. That is more than most.",
            "...",
            "The elemental spirits were not gods. They were tenders. They kept the elements in balance because the Accord asked it of them. Not because they were powerful, but because they understood what balance required.",
            "The ritual did not destroy them. It gave them bodies. Trapped them in shapes the God of Chaos designed for maximum suffering.",
            "When you fight them, remember that. You are not killing them. You are ending what was done to them.",
            "...",
            "There are texts in the ruins east of here. Les Briseurs left their research everywhere. They were proud of it.",
            "If you find anything written in many hands, bring it to the hut north of the Cathedral. The man there can read the old script.",
            "He will not want to. Ask anyway.",
          ];
        } else if (FLAGS.lunaireStage === 2) {
          return [
            "You came after me in the fire zone.",
            "I told myself I did not need it.",
            "...",
            "I knew the fire spirit before the ritual. Not personally, but I knew what it was. What warmth actually means when an entire element embodies it.",
            "Seeing it in that body, doing what the God made it do... it is not easy.",
            "I keep asking: if I had spoken up when I first saw Les Briseurs at work, would any of this have happened? I will never know. That is the part I cannot put down.",
            "...",
            "There are things I have not told you about why I am still here. About what I did the night of the ritual.",
            "Ask me again when the last door opens. I will tell you all of it.",
          ];
        } else if (FLAGS.lunaireStage >= 3 && !FLAGS.allElementalBossesDead) {
          return [
            "The spirits are being freed. I can feel the Accord reassembling, piece by piece, slowly.",
            "...",
            "The Elemental Echoes in each zone, the small fragments the God could not reach, they carry the dungeon keys.",
            "They have been frightened for twelve years. Whatever you do in those zones, do not make it worse for them.",
            "They will not give the keys to someone who arrives like a weapon.",
            "Arrive like something else.",
          ];
        } else {
          return [
            "...",
            "The door is open.",
            "I was in the Cathedral the night of the ritual. Not inside the chamber. I was in the garden. I heard it happen through the stone walls.",
            "I heard them succeed. I heard what came after.",
            "I never told anyone that. Not in twelve years.",
            "...",
            "The Chosen of Chaos is beyond that door. Whatever devotion becomes when it has nowhere left to go.",
            "And below, if the Accord is right... the God of Chaos itself. Still tied to this place. Still unfinished.",
            "I am not coming with you into that chamber.",
            "...",
            "But I will be at the top of these steps when you come back out. I will be there.",
          ];
        }
      },
    },
  ],

  // ── The Bookseller's Hut ─────────────────────────────────────────────────
  hut: [
    {
      id: 'librarian',
      x: 600, y: NPC_Y,
      w: 24, h: 44,
      color: '#2a1a08', accent: '#c8a040',
      name: 'The Old Bookseller',
      getDialogue() {
        if (!FLAGS.hasBook) {
          return [
            "Ah.",
            "A visitor. I would say I was not expecting anyone, but that would be self-deception, and I have had twelve years to get tired of that particular habit.",
            "I was in the Cathedral when the ritual happened. Specifically I was three floors underground with my archive, cataloguing documents I had already catalogued twice.",
            "I was not avoiding anything. That is what I told myself.",
            "...",
            "I knew what Les Briseurs were planning. Not the specifics, but enough. I thought they were wrong. I also thought someone else would say so.",
            "No one did.",
            "If you find the Accord Primordial in the ruins, multiple handwriting, dense, reads like a contract written by people who disagreed with each other the entire time - bring it here.",
            "It will not make me feel better. But it will give us both something to work with.",
          ];
        } else if (!FLAGS.bookRead) {
          FLAGS.bookRead = true;
          FLAGS.libraryUnlocked = true;
          return [
            "...",
            "Set it down. Gently.",
            "...",
            "This is the source document. I recognize the handwriting. At least four of these are Briseurs I knew by name.",
            "That one in the margin, that is Aldric. He taught a seminar I attended twenty years ago. Brilliant man. Completely certain about everything.",
            "...",
            "The Accord Primordial. The original pact between the five elemental spirits.",
            "Each page becomes clearer as you free the spirits. The Accord is literally decoding itself as the balance returns.",
            "...",
            "Les Briseurs did not find a weapon in the void. They found an absence: the space between elements where the fifth spirit should have been. They called it Le Vide Primordial. They thought it was raw energy they could shape.",
            "What they actually found was a presence that had been waiting in that absence for a very long time. Patient. Interested.",
            "Not the energy beneath creation. The question beneath it.",
            "...",
            "The divine artifacts, one hidden in each elemental dungeon, they were made with the intention Les Briseurs lacked. To tend, not to control. The Chaos cannot corrupt them.",
            "Find the Elemental Echoes in each zone. They carry the dungeon keys. Do not arrive like a weapon.",
            "Go free the spirits. Come back and I will tell you what the next pages say.",
          ];
        } else {
          const c = FLAGS.divineCount;
          const placed = Object.values(FLAGS.bossHeadsPlaced).filter(Boolean).length;
          if (placed < 4) return [
            "More pages readable now.",
            `${placed}/4 elemental spirits freed. The Accord is reassembling.`,
            "Here, this section describes the fifth element. The Accord called it l'Equilibre, Balance. Not a passive state. An active spirit.",
            "The one that sat at the center and made conversation possible between the other four.",
            c > 0 ? `You have found ${c}/4 divine artifacts. Good. You are going to need all of them.` : "Seek the hidden dungeons in each zone. The divine artifacts wait inside.",
          ];
          if (c < 4) return [
            "The door is open. The spirits are freed.",
            `But only ${c} of 4 divine artifacts in hand.`,
            "The secret dungeons remain. The Echoes will guide you.",
            "Without those artifacts... you can suppress what is below the Cathedral. You cannot close the door.",
            "...",
            "I do not know how to apologize for what I did not do twelve years ago. I have been trying to find the words.",
            "Maybe the right words are: here is everything I know. Use it.",
          ];
          return [
            "Four spirits freed. Four artifacts. I never believed I would live to see this.",
            "...",
            "The Accord describes the reassembly in the catacombs, in the exact place where the ritual diagram was drawn,.",
            "The God of Chaos came through a ritual. The artifacts undo the ritual. Not with violence. With memory.",
            "You carry what the five spirits left behind. Go finish what Les Briseurs started.",
            "...",
            "I will still be here when it is over. Old men always outlast the impossible.",
          ];
        }
      },
    },
  ],

  ruins: [
    {
      id: 'book_trigger',
      x: 1500, y: 980,
      w: 18, h: 12,
      color: '#402008', accent: '#c8a040',
      name: 'Ancient Remains',
      isObject: true,
      getDialogue() {
        if (!FLAGS.hasBook) {
          FLAGS.hasBook = true;
          pickupItem('book');
          return null; // cutscene handles everything — see triggerBookFound() in main.js
        }
        return ["[ The remains hold nothing more. ]"];
      },
    },
  ],

  fire: [
    {
      id: 'lunaire_fire',
      x: 5620, y: NPC_Y,
      w: 28, h: 48,
      color: '#0a0a20', accent: '#ddeeff',
      name: 'Lunaire',
      getDialogue() {
        if (FLAGS.lunaireStage >= 1) {
          FLAGS.lunaireStage = Math.max(FLAGS.lunaireStage, 2);
          return [
            "I told you to be careful.",
            "...",
            "The Guardian of this zone, the fire spirit, it has been in that body for twelve years. Twelve years of being something it was never meant to be.",
            "It does not distinguish anymore between what it is protecting and what it is destroying.",
            "I have been watching it from a distance. I keep thinking there is a way to reach it.",
            "There is not. I know there is not. You have to free it the hard way.",
            "...",
            "Do not think of it as a fight. Think of it as the last thing you can do for something that has been suffering for a very long time.",
          ];
        }
        return [
          "...",
          "You are in the wrong place.",
          "Or the right place at the wrong time. I have not decided which.",
          "Go back to the Cathedral. There is someone there you need to speak to before you come here.",
        ];
      },
    },
  ],

  water: [
    {
      id: 'lunaire_water',
      x: 3500, y: NPC_Y,
      w: 28, h: 48,
      color: '#0a0a20', accent: '#ddeeff',
      name: 'Lunaire',
      getDialogue() {
        if (FLAGS.lunaireStage >= 2) {
          FLAGS.lunaireStage = Math.max(FLAGS.lunaireStage, 3);
          return [
            "...",
            "I have something you do not know about.",
            "The fifth artifact, the one connected to what was at the center of the Accord. Not fire, not water, not wind, not root. The fifth thing. The balance itself.",
            "I have been carrying it for two years. I found it before any of this, before I understood what it was for.",
            "...",
            "I am afraid of what I will do with it. That is not false modesty. I have thought, more than once, that if I held all five I could -",
            "It does not matter what I thought. The thought was wrong. I know it was wrong.",
            "...",
            "I have sealed myself away from it. I left it somewhere it would be protected until I decided.",
            "I have not decided yet.",
          ];
        }
        return [
          "...",
          "You came here without talking to me first.",
          "That is fine. Most people do not wait.",
          "The water spirit is at the end of this zone. It has been suffering for twelve years in a body it did not choose.",
          "What you do here matters more than how you got here.",
        ];
      },
    },
  ],

  air: [
    {
      id: 'lunaire_air',
      x: 3270, y: 520,   // on cloud(3230, GY-180=520, 120) - mid-zone storm cloud
      w: 28, h: 48,
      color: '#0a0a20', accent: '#ddeeff',
      name: 'Lunaire',
      getDialogue() {
        if (FLAGS.lunaireStage >= 3) {
          FLAGS.lunaireStage = Math.max(FLAGS.lunaireStage, 4);
          return [
            "...",
            "You are further than I expected.",
            "...",
            "The air spirit. When it is freed, and you will free it, I think, you will feel something in the wind afterward. Something that does not belong to grief.",
            "Pay attention to that.",
            "...",
          ];
        }
        return [
          "...",
          "You are ahead of schedule.",
          "The air spirit is up there somewhere. Circling. It cannot stop.",
          "I will be watching. That is all I can offer right now.",
        ];
      },
    },
  ],

  plants: [
    {
      id: 'lunaire_plants',
      x: 3740, y: NPC_Y,
      w: 28, h: 48,
      color: '#0a0a20', accent: '#ddeeff',
      name: 'Lunaire',
      getDialogue() {
        if (FLAGS.lunaireStage >= 4) {
          return [
            "...",
            "I made a decision.",
            "The fifth artifact is in the dungeon beneath this zone. I left it there when I stopped moving, when I stopped being able to trust myself with it.",
            "I need you to go get it.",
            "...",
            "There will be something guarding it. Something that has been guarding it since I put it there.",
            "I am sorry in advance. That was not fair of me.",
            "Go. The catacombs are waiting.",
          ];
        }
        if (FLAGS.lunaireStage > 0) {
          return [
            "...These roots grow toward something. Not sunlight.",
            "I have seen what waits at the end of this zone.",
            "I am not ready to talk about it yet.",
          ];
        }
        return [
          "...",
          "You should not be here.",
          "This place is not for strangers.",
        ];
      },
    },
  ],
};

// ── Dungeon quest data - only revealed to players who know the lore ──────────
const DUNGEON_DATA = {
  plants: {
    hint: "The root spirit left something in the deepest dungeon of this zone. It knew what was coming.",
    location: "Search the sealed passage deep to the west. The door is old. It will recognize the key.",
    keyDesc: "Root Echo's Key",
  },
  air: {
    hint: "The air spirit hid the artifact in the highest place it could find, where the Chaos looked last.",
    location: "Climb to the storm shelf at the far eastern edge of this zone. The passage is narrow.",
    keyDesc: "Wind Echo's Key",
  },
  water: {
    hint: "The water spirit sealed its artifact in the drowned catacombs below the lowest floor.",
    location: "Dive beneath the lower level and press west. The door breathes. You will feel it.",
    keyDesc: "Tidal Echo's Key",
  },
  fire: {
    hint: "The fire spirit cooled a passage in the northeast lava wall before the ritual took it.",
    location: "Find the fissure where the stone is cold. It should not be cold. That is how you know.",
    keyDesc: "Flame Echo's Key",
  },
};

export function updateNPCs(zoneNpcs, enemies, dt) {
  const interact = isInteract();
  if (State.dialogue) return;

  // Regular NPCs
  for (const npc of (zoneNpcs || [])) {
    const dx = Math.abs(P.x - npc.x);
    const dy = Math.abs(P.y - (npc.y || 700));
    if (dx < 150 && dy < 80 && interact) {
      if (!npc._interactedLastFrame) {
        const lines = npc.getDialogue();
        if (lines) State.dialogue = { lines, index: 0, speaker: npc.name };
        npc._interactedLastFrame = true;
      }
    } else {
      npc._interactedLastFrame = false;
    }
  }

  // Neutral enemy interaction
  // GATE: player must have spoken to the bookseller and unlocked the lore
  for (const e of (enemies || [])) {
    if (e.isNeutral && e.interactable && e.state === 'neutral_ready') {
      const dx = Math.abs(P.x - e.x);
      const dy = Math.abs(P.y - e.y);
      if (dx < 100 && dy < 80 && interact && !e._interacted) {
        if (!FLAGS.libraryUnlocked) {
          // Player doesn't know about the neutral spirit system yet
          e._interacted = true;
          State.dialogue = {
            lines: [
              "[ The presence watches you. It does not attack. ]",
              "[ It seems to want to communicate, but you do not understand what it is trying to say. ]",
              "[ Perhaps someone who knows the old ways could help you interpret this. ]",
            ],
            index: 0, speaker: '[ Elemental Echo ]',
          };
          // Let them try again after they've unlocked the lore
          setTimeout(() => { e._interacted = false; }, 3000);
          return;
        }

        e._interacted = true;
        const zid = State.currentZoneId;
        const data = DUNGEON_DATA[zid];

        // Per-zone Echo voice
        const ECHO_SPEAKERS = {
          fire:   '[ Flame Echo ]',
          water:  '[ Tidal Echo ]',
          air:    '[ Wind Echo ]',
          plants: '[ Root Echo ]',
        };
        const ECHO_APPROACH = {
          fire: [
            "Wait.",
            "Please. Wait.",
            "The things near me, they are not what they look like. The Chaos touched them. Reshaped them. But underneath what you see, there is still -",
            "...",
            "No. I know. I know what you had to do. I have watched others come through here.",
            "I am only asking you to remember, while you do it, that the fire in you and the fire in them came from the same place.",
            "You did that. You held that and still moved. I know what that means.",
          ],
          water: [
            "...",
            "I remember what this zone was before the Accord broke.",
            "The water moved. It had somewhere to go. Now it just presses. Trying to fill something that is not a shape.",
            "That is what despair does to water.",
            "...",
            "You moved carefully. You did not try to rush through the grief of this zone.",
            "The water spirit would have recognized that.",
          ],
          air: [
            "I keep starting sentences and -",
            "The wind used to carry things between places. Intentions. It was... there was a direction to it.",
            "Now it circles. That is the madness. Not anger. Just circling. Nothing landing anywhere.",
            "...",
            "I will be honest. I have given the key to two people before you. Neither came back.",
            "I am still giving it. That is the wind's nature: it tries again. It does not learn not to try.",
            "You moved like you trusted the ground even when there was not any. The spirit said to watch for that.",
          ],
          plants: [
            "...",
            "The roots remember everything that has happened in this zone.",
            "Every person who came through. Every creature that was changed by the Chaos. Every small thing that grew and was overgrown and tried again.",
            "I am not going to tell you what was around me was deserving of what you did. I will only tell you that the grove remembers them as they were.",
            "You acted without contempt. I felt it in the roots.",
            "The root spirit said: this goes to someone who understands that growth happens after grief, not instead of it.",
          ],
        };

        if (data) {
          const approachLines = ECHO_APPROACH[zid] || [
            "You spared them. I will not forget that.",
          ];
          State.dialogue = {
            lines: [
              ...approachLines,
              "...",
              data.hint,
              data.location,
              `[ You receive the ${data.keyDesc}. ]`,
              "What is inside is old. It has been waiting a long time.",
              "Go carefully.",
            ],
            index: 0, speaker: ECHO_SPEAKERS[zid] || '[ Elemental Echo ]',
          };
        } else {
          State.dialogue = {
            lines: [
              "You did not strike me.",
              "...",
              "I have been here since the night of the ritual. I did not think anyone would come who understood.",
              "I cannot say more than that. But I will not forget.",
            ],
            index: 0, speaker: '[ Elemental Echo ]',
          };
        }
        FLAGS.dungeonHints.add(zid);
        FLAGS.dungeonKeys.add(zid);
        e.state = 'neutral_done';
        e.interactable = false;
      }
    }
  }

  // Neutral mob death messages
  for (const e of (enemies || [])) {
    if (e.state === 'dead' && e.deathMsg && !e.msgShown) {
      e.msgShown = true;
      State.dialogue = { lines: [e.deathMsg], index: 0, speaker: '[ Dying Spirit ]' };
    }
  }
}

export function getZoneNPCs(zoneId) {
  const npcs = ZONE_NPCS[zoneId] || [];
  // Lunaire disappears from all zones after her true form is defeated
  if (FLAGS.bossKilled && FLAGS.bossKilled.lunaire) {
    return npcs.filter(n => !n.id || !n.id.startsWith('lunaire'));
  }
  return npcs;
}
