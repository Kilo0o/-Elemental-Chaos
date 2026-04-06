// constants.js — world geometry + platform factories
export const GY   = 700;
export const GH   = 50;
export const UGY  = 980;
export const UGH  = 70;
export const ZBOT = 1120;

export const sol  = (x,y,w,h)      => ({x,y,w,h,solid:true});
export const plat = (x,y,w,h=18)   => ({x,y,w,h,solid:false});
export const wall = (x,y,h,w=40)   => ({x,y,w,h,solid:true});

export function groundSlabs(zw, holes=[]) {
  const slabs=[]; let cx=0;
  for (const [gs,ge] of [...holes].sort((a,b)=>a[0]-b[0])) {
    if (cx<gs) slabs.push(sol(cx,GY,gs-cx,GH)); cx=ge;
  }
  slabs.push(sol(cx,GY,zw-cx,GH));
  return slabs;
}

export const ch = (sx,y,n,sp=280,w=190) =>
  Array.from({length:n},(_,i)=>plat(sx+i*sp,y,w));

// Diagonal ramp — one-way surface that slopes.
// leftY  = surface Y at the left edge (player feet land here when walking left edge)
// rise   = total Y change left→right: negative = ascends to right, positive = descends to right
export const ramp = (x, leftY, w, rise, thick = 22) => ({
  x,
  y: Math.min(leftY, leftY + rise) - thick,
  w,
  h: Math.abs(rise) + thick * 2,
  solid: false,
  _ramp: true,
  _leftY: leftY,
  _rise: rise,
});
