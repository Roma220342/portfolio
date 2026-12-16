/* The cover flies between the home card and the top of the case.
   Before the route changes we note where the cover is on screen; the new page starts its cover in that
   spot and moves it into place. Only transforms change (the GPU moves layers, nothing is repainted):
   the box stretches from the old shape to the new one, and its content gets the opposite stretch,
   so the screens inside keep their shape and size. */
import {animate} from 'motion';
import {calm} from './media.jsx';

export const EASE = [0.32, 0.72, 0, 1];
/* for things appearing: quick to start, very long soft landing */
export const SOFT = [0.23, 1, 0.32, 1];
let flight = null;

export const inFlight = () => !!flight;

export function takeOff(el) {
  if (!el || calm()) { flight = null; return; }
  const r = el.getBoundingClientRect();
  flight = r.bottom > 0 && r.top < innerHeight && r.width > 0 ? {rect: r} : null;
}

const lerp = (a, b, t) => a + (b - a) * t;

/* returns true when it flew */
export function land(el) {
  const f = flight; flight = null;
  const inner = el?.firstElementChild;
  if (!f || !inner) return false;
  const to = el.getBoundingClientRect(), from = f.rect;
  if (!to.width || !to.height) return false;
  const sx = from.width / to.width, sy = from.height / to.height;
  const u = sy; // screens are sized by height, so matching heights keeps them exactly as they were on the card
  const dx = from.left - to.left + (from.width - to.width) / 2, dy = from.top - to.top + (from.height - to.height) / 2;
  const r = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
  const set = (t) => {
    const X = lerp(sx, 1, t), Y = lerp(sy, 1, t), U = lerp(u, 1, t);
    el.style.transform = `translate3d(${lerp(dx, 0, t)}px,${lerp(dy, 0, t)}px,0) scale(${X},${Y})`;
    el.style.borderRadius = `${r / X}px / ${r / Y}px`;
    inner.style.transform = `scale(${U / X},${U / Y})`;
  };
  el.style.transformOrigin = inner.style.transformOrigin = '50% 50%';
  el.style.willChange = inner.style.willChange = 'transform';
  el.style.zIndex = 30;
  set(0);
  animate(0, 1, {duration: 0.5, ease: EASE, onUpdate: set}).then(() => {
    for (const p of ['transform', 'borderRadius', 'willChange', 'zIndex', 'transformOrigin']) { el.style[p] = ''; inner.style[p] = ''; }
  });
  return true;
}
