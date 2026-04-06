// puzzles.js — switch/gate puzzle system for secret dungeons
// Supports two modes per gate:
//   • Standard:   requireSwitches — any order, all must be active
//   • Sequential: requiredOrder   — must be activated in exact sequence; wrong press resets

import { P, State } from './state.js';
import { isInteract, Prev } from './input.js';
import { ZONES } from './zones/zones.js';

function getZonePuzzle() {
  return ZONES[State.currentZoneId];
}

export function updatePuzzles(dt) {
  const z = getZonePuzzle();
  if (!z || !z.switches) return;

  const interact = isInteract();

  for (const sw of z.switches) {
    if (sw.activated) continue;
    const dx = Math.abs(P.x - (sw.x + sw.w / 2));
    const dy = Math.abs((P.y - P.h / 2) - (sw.y + sw.h / 2));
    if (dx > sw.w + 20 || dy > sw.h + 30) continue;
    if (!interact || Prev.interact) continue;

    // Check if this switch is "allowed" by any sequential gate in progress
    const seqBlock = _isBlockedBySequence(z, sw.id);
    if (seqBlock) {
      // Wrong order — reset that gate's progress and notify
      _resetSequence(z, seqBlock);
      State.dialogue = {
        lines: [
          '[ Wrong order. The seals reset. ]',
          `[ Hint: ${seqBlock.hintMessage || 'start over from the beginning.'} ]`,
        ],
        index: 0, speaker: '[ Mechanism ]',
      };
      break;
    }

    sw.activated = true;
    _evaluateGates(z);
    State.dialogue = {
      lines: [sw.message || '[ Lever activated ]'],
      index: 0, speaker: '[ Mechanism ]',
    };
    break;
  }

  // Sync gate plat solidity — skip _bossGate plats, which the boss system controls
  if (z.gates) {
    for (const gate of z.gates) {
      const plat = z.plats.find(p => p._gateId === gate.id);
      if (plat) plat.solid = !gate.open;
    }
  }
}

// Returns the gate that this switch is currently violating (activated out of order)
function _isBlockedBySequence(z, swId) {
  if (!z.gates) return null;
  for (const gate of z.gates) {
    if (gate.open || !gate.requiredOrder) continue;
    const order  = gate.requiredOrder;
    // Find how far through the sequence we currently are
    const progress = order.filter(sid => z.switches.find(s => s.id === sid)?.activated).length;
    // The NEXT expected switch in order
    const expected = order[progress];
    // If this switch is in the gate's sequence but isn't the expected one → wrong order
    if (order.includes(swId) && swId !== expected) {
      return gate;
    }
  }
  return null;
}

// Reset all switches that belong to a sequential gate's sequence
function _resetSequence(z, gate) {
  for (const sid of gate.requiredOrder) {
    const sw = z.switches.find(s => s.id === sid);
    if (sw) sw.activated = false;
  }
}

function _evaluateGates(z) {
  if (!z.gates) return;
  for (const gate of z.gates) {
    if (gate.open) continue;

    let allMet = false;
    if (gate.requiredOrder) {
      // Sequential: all switches must be activated in exact order
      allMet = gate.requiredOrder.every(sid =>
        z.switches.find(sw => sw.id === sid)?.activated
      );
    } else {
      // Standard: all required switches active in any order
      allMet = gate.requireSwitches.every(sid =>
        z.switches.find(sw => sw.id === sid)?.activated
      );
    }

    if (allMet) {
      gate.open = true;
      State.dialogue = {
        lines: [gate.openMessage || '[ A passage opens somewhere... ]'],
        index: 0, speaker: '[ Mechanism ]',
      };
    }
  }
}

export function resetPuzzles(zoneId) {
  const z = ZONES[zoneId];
  if (!z) return;
  if (z.switches) z.switches.forEach(sw => { sw.activated = false; });
  if (z.gates)   z.gates.forEach(gate => {
    gate.open = false;
    const plat = z.plats.find(p => p._gateId === gate.id);
    if (plat) plat.solid = true;
  });
}
