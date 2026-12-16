/* the quiet shore under "Write to me": the page ends where it started */
import {useLayoutEffect, useRef} from 'react';
import {Otter} from './pondArt.jsx';
import {Shore} from './Shore.jsx';
import {createReedsRenderer} from './pondWater.js';

const WATER = [72, 143, 171];
/* x, y, how many, lean, height: as reedBanks in pondWater.js */
const BANKS = [
  [.03, .9, 9, .1, 143], [.075, .95, 7, -.08, 115], [.15, .96, 4, .16, 87], [.36, .97, 3, -.1, 71],
  [.57, .97, 3, .12, 68], [.86, .97, 4, -.16, 90], [.93, .95, 8, .06, 121], [.975, .9, 8, -.1, 140], [.22, .26, 3, .1, 68], [.8, .26, 3, -.1, 65],
];

export function FootShore() {
  const reeds = useRef(null);
  useLayoutEffect(() => {
    const canvas = reeds.current, art = createReedsRenderer(canvas, BANKS);
    if (!art) return;
    let was = '';
    const draw = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h || was === `${w} ${h}`) return;
      was = `${w} ${h}`;
      art.resize(w, h); art.draw(0, true);
    };
    draw();
    const size = new ResizeObserver(draw);
    size.observe(canvas);
    return () => size.disconnect();
  }, []);
  return (
    <div className="foot-shore" aria-hidden="true">
      <Shore tint={WATER} depth={52} />
      <svg className="foot-otter" viewBox="0 0 48 48"><g>
        <Otter />
        <g fill="#dfb995"><circle cx="19.6" cy="13" r="1.25" /><circle cx="28.4" cy="13" r="1.25" /></g>
        <path d="M18.4 12.8Q19.6 14 20.8 12.8M27.2 12.8Q28.4 14 29.6 12.8" fill="none" stroke="#2c231d" strokeWidth=".6" strokeLinecap="round" />
      </g></svg>
      <canvas className="foot-reeds" ref={reeds} />
    </div>
  );
}
