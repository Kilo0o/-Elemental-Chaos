// items.js — item definitions, inventory helpers, weapon stats

import { FLAGS } from './gameflags.js';
import { P } from './state.js';

export const ITEMS = {
  book: {
    id: 'book', name: 'The Ancient Codex',
    desc: 'A sealed tome found on skeletal remains in the ruins. Illegible — for now.',
    icon: '📖',
  },
  sword_base: {
    id: 'sword_base', name: 'Fallen Sword',
    desc: 'Your starting blade. Faithful, if unremarkable. It has seen better hands.',
    damage: 20, icon: '⚔️',
  },
  pillar_sword: {
    id: 'pillar_sword', name: 'Pillar Sword',
    desc: 'Hidden within a cathedral pillar for centuries. Strikes with uncommon force.',
    damage: 35, icon: '🗡️',
  },
  lance_divine: {
    id: 'lance_divine', name: 'Divine Lance',
    desc: 'A sacred weapon from the Fire Tomb. Long reach, devastating impact.',
    damage: 45, reach: 90, manaCost: 3, icon: '🔱',
  },
  shield_divine: {
    id: 'shield_divine', name: 'Divine Shield',
    desc: 'Parry window +8 frames. Absorbs 50% of incoming damage when blocking.',
    damage: 15, parryBonus: 8, manaCost: 2, icon: '🛡️',
  },
  armor_divine: {
    id: 'armor_divine', name: 'Divine Armor',
    desc: 'Max HP +50. All damage reduced by 20%. The gods forged this to survive the Chaos.',
    hpBonus: 50, damageReduction: 0.2, icon: '⚜️',
  },
  lunar_artifact: {
    id: 'lunar_artifact', name: 'Lunar Artifact',
    desc: 'Crystallized moonlight. Press [Space] to hurl lunar fragments at your enemies.',
    damage: 30, manaCost: 5, icon: '🌙',
  },

  // ── Elemental Boss Heads — needed to open the Cathedral's great door ────
  head_fire: {
    id: 'head_fire', name: 'Head of the Guardian',
    desc: 'The severed head of the Guardian of the Flame. Still warm. Bring it to the Cathedral door.',
    icon: '💀', isHead: true, bossKey: 'fire',
  },
  head_water: {
    id: 'head_water', name: 'Head of the Sovereign',
    desc: 'The severed head of the Sovereign of the Abyss. Drips endlessly. Bring it to the Cathedral door.',
    icon: '💀', isHead: true, bossKey: 'water',
  },
  head_air: {
    id: 'head_air', name: 'Head of the Lord of Storms',
    desc: 'The severed head of the Lord of Storms. The wind still moans through it. Bring it to the Cathedral door.',
    icon: '💀', isHead: true, bossKey: 'air',
  },
  head_plants: {
    id: 'head_plants', name: 'Head of the Mother',
    desc: 'The severed head of the Mother of Roots. Roots still writhe from the neck. Bring it to the Cathedral door.',
    icon: '💀', isHead: true, bossKey: 'plants',
  },
};

export function getWeaponDamage() {
  const eq = ITEMS[_equippedWeapon];
  return eq?.damage ?? ITEMS.sword_base.damage;
}

export function getWeaponManaCost() {
  const eq = ITEMS[_equippedWeapon];
  return eq?.manaCost ?? 0;
}

export function getWeaponReach() {
  const eq = ITEMS[_equippedWeapon];
  return eq?.reach ?? 70;
}

export function getParryBonus() {
  return FLAGS.inventory.includes('shield_divine') ? ITEMS.shield_divine.parryBonus : 0;
}

export function getDamageReduction() {
  return FLAGS.inventory.includes('armor_divine') ? ITEMS.armor_divine.damageReduction : 0;
}

// Which weapon is currently equipped (id string or null)
let _equippedWeapon = 'sword_base';

export function getEquipped() { return _equippedWeapon; }

export function equipItem(id) {
  if (!FLAGS.inventory.includes(id) && id !== 'sword_base') return;
  if (ITEMS[id] && ITEMS[id].damage !== undefined) {
    // Toggle back to sword_base if same item re-equipped
    if (_equippedWeapon === id && id !== 'sword_base') {
      _equippedWeapon = 'sword_base';
    } else {
      _equippedWeapon = id;
    }
  }
}

export function useItem(id) {
  const def = ITEMS[id];
  if (!def || !def.consumable) return;
  const idx = FLAGS.inventory.indexOf(id);
  if (idx === -1) return;
  if (def.healHp)   { P.hp   = Math.min(P.hp   + def.healHp,   P.maxHp);   }
  if (def.healMana) { P.mana = Math.min(P.mana + def.healMana, P.maxMana); }
  FLAGS.inventory.splice(idx, 1);
}

export function pickupItem(id) {
  if (!FLAGS.inventory.includes(id)) {
    FLAGS.inventory.push(id);
    // Update divine weapon flags
    if (id === 'lance_divine')   FLAGS.divineWeapons.lance  = true;
    if (id === 'shield_divine')  FLAGS.divineWeapons.shield = true;
    if (id === 'armor_divine')   FLAGS.divineWeapons.armor  = true;
    if (id === 'lunar_artifact') FLAGS.divineWeapons.lunar  = true;
    // Immediate HP bonus for armor
    if (id === 'armor_divine') {
      P.maxHp += 50;
      P.hp = Math.min(P.hp + 50, P.maxHp);
    }
  }
}
