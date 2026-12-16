/* One clip: a plain <video>, so the browser's own hardware path plays it and several run at once without stutter.
   Over it sits a clear canvas with the finger (touches.js), painted only while a finger is on the screen.
   The video lives in a closed shadow root: Opera puts its own "pop out" and "skip" buttons on every video it finds in
   the page (the second one on each start, even without a pointer), and it does not look inside a closed root.
   Do not paint the frames onto a canvas: with the 880x1920 60 fps Bridge clips that dropped the page to 5-15 fps. */
import {useLayoutEffect, useRef} from 'react';
import {TOUCHES} from './touches.js';
import {paintTouches, touching} from './finger.js';
import './film.css';

/* the last picture of every clip, so the same clip on the next page starts from it and nothing blinks */
const lastFrame = new Map();
const MELT = 0.07; // seconds before the end when the last picture is held, to melt into the first one

const size = (c, box) => { // exactly the device pixels of the box
  const k = Math.min(devicePixelRatio || 1, 3), w = Math.round(box.clientWidth * k), h = Math.round(box.clientHeight * k);
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
};
const cover = (g, pic, w, h, W, H, top) => { // the same crop as object-fit: cover
  const s = Math.max(W / w, H / h), dw = w * s, dh = h * s;
  g.drawImage(pic, (W - dw) / 2, top ? 0 : (H - dh) / 2, dw, dh);
};

const makeVideo = (host) => {
  const v = document.createElement('video');
  v.style.cssText = 'display:block;width:100%;height:100%;object-fit:cover;object-position:inherit';
  v.muted = v.defaultMuted = v.playsInline = v.disablePictureInPicture = v.disableRemotePlayback = true;
  v.tabIndex = -1;
  host.attachShadow({mode: 'closed'}).append(v);
  return v;
};

export function Film({k, src, poster, videoRef, loop = false, label}) {
  const host = useRef(null), own = useRef(null), veil = useRef(null), finger = useRef(null);
  useLayoutEffect(() => {
    const v = own.current || (own.current = makeVideo(host.current)), c = veil.current, f = finger.current, marks = TOUCHES[k];
    const top = getComputedStyle(v).objectPosition.endsWith(' 0%');
    if (videoRef) videoRef.current = v;
    v.loop = loop; v.poster = poster; v.preload = src ? 'auto' : 'none';
    if (label) v.setAttribute('aria-label', label); else v.setAttribute('aria-hidden', 'true');
    if (src && v.getAttribute('src') !== src) v.src = src;
    let raf = 0, last = 0, taken = false, drawn = false;

    const keep = (pic, w, h) => { size(c, v); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; cover(g, pic, w, h, c.width, c.height, top); };
    const show = () => { c.style.transition = 'none'; c.style.opacity = 1; };
    const melt = (ms) => { c.style.transition = `opacity ${ms}ms ease`; c.style.opacity = 0; };

    const tick = () => {
      const t = v.currentTime;
      if (loop && v.duration) {
        if (!taken && v.duration - t < MELT && v.readyState >= 2) { keep(v, v.videoWidth, v.videoHeight); show(); taken = true; }
        else if (taken && t < last) { melt(300); taken = false; }
      }
      last = t;
      if (marks) {
        const now = touching(marks, t);
        if (now || drawn) {
          size(f, v);
          const g = f.getContext('2d');
          g.clearRect(0, 0, f.width, f.height);
          if (now) paintTouches(g, marks, t, f.width, f.height);
          drawn = now;
        }
      }
      raf = v.paused ? 0 : requestAnimationFrame(tick);
    };
    const run = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const ready = () => { if (!v.seeking && v.readyState >= 2) melt(120); };
    const on = [['play', run], ['seeked', run], ['seeked', ready], ['loadeddata', ready]];
    on.forEach(([e, fn]) => v.addEventListener(e, fn));

    const was = lastFrame.get(k);
    if (was) { keep(was, was.width, was.height); show(); }

    return () => {
      cancelAnimationFrame(raf);
      on.forEach(([e, fn]) => v.removeEventListener(e, fn));
      const b = v.getBoundingClientRect();
      if (v.readyState >= 2 && v.currentTime && b.bottom > 0 && b.top < innerHeight) {
        const p = document.createElement('canvas');
        p.width = v.videoWidth; p.height = v.videoHeight;
        p.getContext('2d').drawImage(v, 0, 0);
        lastFrame.set(k, p);
      }
      v.pause();
      setTimeout(() => { if (!v.isConnected) { v.removeAttribute('src'); v.load(); } }, 1000); // free the decoder
    };
  }, [k, loop, src, poster, label]);
  return <>
    <div ref={host} className="film clip" />
    <canvas ref={veil} className="film veil" aria-hidden="true" />
    {TOUCHES[k] && <canvas ref={finger} className="film finger" aria-hidden="true" />}
  </>;
}
