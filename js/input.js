// input.js — keyboard + mouse state

export const K = {};
export const Prev = {
  jump:false, dash:false, interact:false,
  attack:false, parry:false,
  healHp:false, healMana:false,
  deathA:false, deathB:false,
  dialogueNext:false,
  anyKey:false,
  inventory:false,
  invUp:false, invDown:false, invLeft:false, invRight:false,
  invConfirm:false, invClose:false,
  cutsceneNext:false,
};

const PREVENT = [
  'ArrowLeft','ArrowRight','ArrowUp','ArrowDown',
  'Space','ShiftLeft','ShiftRight',
  'KeyW','KeyA','KeyS','KeyD','KeyZ','KeyE','KeyF',
  'KeyR','KeyT','KeyK','KeyJ','Tab','KeyI','Enter',
];

window.addEventListener('keydown', e => {
  K[e.code]=true;
  if(PREVENT.includes(e.code)) e.preventDefault();
});
window.addEventListener('keyup', e => { K[e.code]=false; });

export const isUp       = () => !!(K['ArrowUp']   || K['KeyW']);
export const isDown     = () => !!(K['ArrowDown']  || K['KeyS']);
export const isLeft     = () => !!(K['ArrowLeft']  || K['KeyA']);
export const isRight    = () => !!(K['ArrowRight'] || K['KeyD']);
export const isJump     = () => !!(K['ArrowUp'] || K['KeyW'] || K['KeyZ']);
export const isDash     = () => !!(K['ShiftLeft'] || K['ShiftRight']);
export const isInteract = () => !!(K['KeyE'] || K['KeyF']);
export const isAttack   = () => !!(K['Space'] || K['KeyJ']);
export const isParry    = () => !!(K['KeyK']);
export const isHealHp   = () => !!(K['KeyR']);
export const isHealMana = () => !!(K['KeyT']);
export const isDeathA   = () => !!(K['ArrowLeft']  || K['KeyA']);
export const isDeathB   = () => !!(K['ArrowRight'] || K['KeyD']);
export const isDialogueNext = () => !!(K['KeyE'] || K['KeyF'] || K['Space']);
export const isAnyKey   = () => Object.values(K).some(Boolean);
export const isInventory  = () => !!(K['Tab'] || K['KeyI']);
export const isInvUp      = () => !!(K['ArrowUp']    || K['KeyW']);
export const isInvDown    = () => !!(K['ArrowDown']  || K['KeyS']);
export const isInvLeft    = () => !!(K['ArrowLeft']  || K['KeyA']);
export const isInvRight   = () => !!(K['ArrowRight'] || K['KeyD']);
export const isInvConfirm = () => !!(K['Enter'] || K['KeyE'] || K['Space']);
export const isInvClose   = () => !!(K['Tab'] || K['KeyI'] || K['Escape']);
