// gameflags.js — global game event tracking
export const FLAGS = {
  bossKilled: {
    // Elemental bosses (required for main door)
    fire: false, water: false, air: false, plants: false,
    // Secret dungeon bosses
    serpent: false, golem: false, dragon: false, lunaire: false,
    // Final bosses
    eluChaos: false, dieuChaos: false,
  },
  zoneOrder: [],
  zonesCleared: new Set(),
  inventory: ['sword_base'],
  hasBook: false,
  bookRead: false,
  divineWeapons: { lance: false, shield: false, armor: false, lunar: false },
  bossHeadsPlaced: { fire: false, water: false, air: false, plants: false },
  pillarHits: 0,
  pillarRewardGiven: false,
  dungeonHints: new Set(),
  // Keys to secret dungeons — one per elemental zone, earned by sparing the neutral enemy
  dungeonKeys: new Set(),   // values: 'fire','water','air','plants'
  lunaireStage: 0,
  libraryUnlocked: false,
  doorUnlocked: false,
  deathCount: 0,
  deathPenaltyActive: false,   // x2 enemy stats after first non-boss death; never stacks
  enemyBonusTimer: 0,
  _lunaireFireSave: false,
  moonfires: {},  // { 'zoneid_index': true } — tracks lit moonfires

  // ── Cutscene flags ────────────────────────────────────────────────────────
  _cutsceneWorldIntroDone: false,
  _cutsceneBookDone: false,
  _cutsceneDoorDone: false,
  // per-boss: _cutsceneBoss_fire, _cutsceneBoss_water, etc. (added dynamically)

  get divineCount() {
    return Object.values(this.divineWeapons).filter(Boolean).length;
  },
  get allElementalBossesDead() {
    const b = this.bossKilled;
    return b.fire && b.water && b.air && b.plants;
  },
  get allHeadsPlaced() {
    const h = this.bossHeadsPlaced;
    return h.fire && h.water && h.air && h.plants;
  },
  // True ending path requires all 4 divine weapons carried when killing Chosen of Chaos
  get hasDivineArsenal() {
    return this.divineCount >= 4;
  },
  get hasTrueEnding() {
    return this.divineCount >= 4;
  },
  get enemyStatMultiplier() {
    return this.deathPenaltyActive ? 2.0 : 1.0;
  },
  markZoneCleared(id) {
    if (!this.zonesCleared.has(id)) {
      this.zoneOrder.push(id);
      this.zonesCleared.add(id);
    }
  },
};
