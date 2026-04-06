// canvas.js — canvas setup, size constants, zoom

export const CW   = 1280;
export const CH   = 720;
export const ZOOM = 1.75;
export const VW   = CW / ZOOM;   // ~731 world-units visible horizontally
export const VH   = CH / ZOOM;   // ~411 world-units visible vertically

export const canvas = document.getElementById('c');
export const ctx    = canvas.getContext('2d');

// Device pixel ratio — fixes blurry text/graphics on retina/HiDPI screens
export const DPR = window.devicePixelRatio || 1;

canvas.width  = CW * DPR;
canvas.height = CH * DPR;

// Keep canvas visually the right size; scaling is handled internally via DPR
canvas.style.width  = CW + 'px';
canvas.style.height = CH + 'px';

function resize() {
  const s = Math.min(window.innerWidth / CW, window.innerHeight / CH);
  canvas.style.width  = (CW * s) + 'px';
  canvas.style.height = (CH * s) + 'px';
}
resize();
window.addEventListener('resize', resize);
