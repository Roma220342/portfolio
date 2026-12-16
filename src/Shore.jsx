/* The pond's material for the rest of the site: a soft patch of colour with the same grainy shore as the
   water in OtterPond, but painted once and still. Each case has its own colour: `shore` in content.js. */
import {useLayoutEffect, useRef} from 'react';

const rng = (s) => () => (s = (Math.imul(1664525, s) + 1013904223) >>> 0) / 4294967296;

/* how far the patch reaches past its box, so the visible line of the soft edge sits on the box */
const fadeOf = (short) => Math.min(Math.max(short * 0.071, 26), 39);

/* painting takes about 60 ms, so a patch is kept: the case opens with the one from its card, slightly stretched,
   and nothing is painted while the cover flies */
const kept = new Map();
const near = (a, b) => a / b > 0.8 && a / b < 1.25;
const find = (w, h, tint) => kept.get(String(tint))?.find((p) => near(p.w, w) && near(p.h, h));
function make(w, h, tint, depth) {
  const pic = {w, h, canvas: document.createElement('canvas')}, key = String(tint);
  paint(pic.canvas, w, h, tint, depth);
  kept.set(key, [pic, ...(kept.get(key) || [])].slice(0, 3));
  return pic;
}

const DEPTH = 17;
const outOf = (w, h) => fadeOf(Math.min(w, h)) * 0.5 + 6;

/* a press on a small card: get the big patch of its case ready before the click lands (sizes as .hero in styles.css) */
export function warm(tint) {
  if (innerWidth <= 900) return;
  const w = document.querySelector('.wrap').clientWidth, h = Math.min(w / 1.6, innerHeight * 0.84), out = outOf(w, h) * 2;
  if (!find(w + out, h + out, tint)) make(w + out, h + out, tint, DEPTH);
}

function paint(canvas, w, h, [r, g, b], depth) {
  const ratio = Math.min(1, Math.sqrt(540000 / (w * h)));
  const W = canvas.width = Math.round(w * ratio), H = canvas.height = Math.round(h * ratio);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const short = Math.min(w, h), fade = fadeOf(short) * ratio, pad = fade * 0.5 + 6 * ratio, corner = Math.min(short * 0.12, 64) * ratio;
  const image = ctx.createImageData(W, H), data = image.data, rand = rng(97531);
  // slow light and dark places, like depth in the pond: a few random heights, smoothly joined
  const cell = 170 * ratio, cols = Math.ceil(W / cell) + 2, heights = Array.from({length: cols * (Math.ceil(H / cell) + 2)}, rand);
  const ease = (t) => t * t * (3 - 2 * t);
  for (let y = 0; y < H; y++) {
    const by = Math.abs(y - H / 2) - (H / 2 - pad - corner), waveX = (Math.sin(y * 0.027) * 1.7 + Math.cos(y * 0.071) * 0.8) * ratio;
    const cy = Math.floor(y / cell), ty = ease(y / cell - cy);
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4, bx = Math.abs(x - W / 2) - (W / 2 - pad - corner), grain = rand() - 0.5;
      const edge = Math.hypot(Math.max(bx, 0), Math.max(by, 0)) + Math.min(Math.max(bx, by), 0) - corner + waveX + Math.sin(x * 0.023) * 2.1 * ratio;
      const a = ease(Math.min(1, Math.max(0, 0.5 - edge / fade)));
      if (!a) continue;
      const cx = Math.floor(x / cell), tx = ease(x / cell - cx), n = cy * cols + cx;
      const top = heights[n] + (heights[n + 1] - heights[n]) * tx, low = heights[n + cols] + (heights[n + cols + 1] - heights[n + cols]) * tx;
      const light = (top + (low - top) * ty - 0.5) * depth + grain * 20;
      data[i] = r + light; data[i + 1] = g + light; data[i + 2] = b + light;
      data[i + 3] = 255 * Math.min(1, Math.max(0, a + grain * 5 * a * (1 - a))); // the grain shows most where the edge fades
    }
  }
  ctx.putImageData(image, 0, 0);
}

export function Shore({tint, depth = DEPTH, eager}) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const canvas = ref.current, box = canvas.parentElement;
    let was = '', timer = 0, close = !!eager;
    const draw = () => {
      const w = box.clientWidth, h = box.clientHeight;
      if (!w || !h || was === `${w} ${h}`) return;
      const out = outOf(w, h), W = w + out * 2, H = h + out * 2;
      const pic = find(W, H, tint) || (close && make(W, H, tint, depth));
      if (!pic) return; // far down the page: painted when it comes closer
      was = `${w} ${h}`;
      canvas.style.inset = `${-out}px`;
      canvas.style.width = `${W}px`; canvas.style.height = `${H}px`;
      canvas.width = pic.canvas.width; canvas.height = pic.canvas.height;
      canvas.getContext('2d')?.drawImage(pic.canvas, 0, 0);
    };
    draw();
    const size = new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(draw, 120); });
    size.observe(box);
    const view = new IntersectionObserver(([e]) => { if (e.isIntersecting) { close = true; view.disconnect(); draw(); } }, {rootMargin: '700px 0px'});
    view.observe(box);
    return () => { clearTimeout(timer); size.disconnect(); view.disconnect(); };
  }, [tint, depth, eager]);
  return <canvas className="shore" style={{position: 'absolute'}} ref={ref} aria-hidden="true" />;
}

/* a small tile of water-coloured grain for the arrow in a case */
let tile = '';
export function inkTile() {
  if (tile) return tile;
  const c = document.createElement('canvas'), ctx = c.getContext('2d'), rand = rng(42);
  c.width = c.height = 96;
  const image = ctx.createImageData(96, 96);
  for (let i = 0; i < image.data.length; i += 4) {
    const g = rand(), light = g > 0.8 ? 70 : g * 26;
    image.data[i] = 28 + light; image.data[i + 1] = 98 + light; image.data[i + 2] = 128 + light;
    image.data[i + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
  return (tile = c.toDataURL());
}
