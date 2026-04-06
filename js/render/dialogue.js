// render/dialogue.js - dialogue box overlay

import { ctx, CW, CH, DPR } from '../canvas.js';
import { State }       from '../state.js';
import { ZONES }       from '../zones/zones.js';
import { isDialogueNext, Prev } from '../input.js';

export function updateDialogue() {
  if (!State.dialogue) return;
  const next = isDialogueNext();
  if (next && !Prev.dialogueNext) {
    State.dialogue.index++;
    if (State.dialogue.index >= State.dialogue.lines.length) State.dialogue = null;
  }
  Prev.dialogueNext = next;
}

export function drawDialogue() {
  if (!State.dialogue) return;
  const t = Date.now() / 1000;
  const d = State.dialogue;
  const z = ZONES[State.currentZoneId];

  ctx.save(); ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

  const bx=40, by=CH-155, bw=CW-80, bh=120;
  ctx.fillStyle = 'rgba(0,0,0,0.92)'; ctx.fillRect(bx, by, bw, bh);
  ctx.strokeStyle = z.acc + 'aa'; ctx.lineWidth = 1.5; ctx.strokeRect(bx+1, by+1, bw-2, bh-2);
  ctx.strokeStyle = z.acc + '33'; ctx.lineWidth = 0.8; ctx.strokeRect(bx+5, by+5, bw-10, bh-10);

  // Speaker - pick per-line speaker if _multiSpeaker, else use top-level speaker
  const currentSpeaker = d._multiSpeaker
    ? (d._multiSpeaker[d.index]?.speaker || d.speaker || '')
    : (d.speaker || '');

  ctx.font = 'bold 15px Cinzel,Georgia,serif'; ctx.textAlign = 'left';
  ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
  ctx.strokeText(currentSpeaker, bx+16, by+22);
  ctx.fillStyle = z.acc;
  ctx.fillText(currentSpeaker, bx+16, by+22);

  // Text with word wrap - crisp, no blur
  const line = d.lines[d.index] || '';
  ctx.font = '16px Cinzel,Georgia,serif';
  ctx.strokeStyle = 'rgba(0,0,0,0.8)'; ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(255,255,255,0.96)';
  const words = line.split(' '); let row = ''; const maxW = bw - 30;
  let ly = by + 48;
  for (const w of words) {
    const test = row ? row + ' ' + w : w;
    if (ctx.measureText(test).width > maxW) {
      ctx.strokeText(row, bx+16, ly);
      ctx.fillText(row, bx+16, ly);
      row=w; ly+=20;
    } else row = test;
  }
  ctx.strokeText(row, bx+16, ly);
  ctx.fillText(row, bx+16, ly);

  // Blinking prompt
  const pp = 0.5 + 0.5*Math.abs(Math.sin(t*3));
  ctx.font = '13px Cinzel,Georgia,serif'; ctx.textAlign = 'right';
  ctx.strokeStyle = 'rgba(0,0,0,0.7)'; ctx.lineWidth = 2;
  const hasMore = d.index < d.lines.length - 1;
  const prompt = hasMore ? '[E] Continue ►' : '[E] Close';
  ctx.strokeText(prompt, bx+bw-14, by+bh-10);
  ctx.fillStyle = `rgba(255,255,255,${pp})`;
  ctx.fillText(prompt, bx+bw-14, by+bh-10);

  ctx.restore();
}
