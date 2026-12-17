import {useEffect, useRef, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {COMPARE} from './content.js';
import CHAPTERS from './cmp-chapters.json';
import {calm, PHONE_AR} from './media.jsx';
import {EASE} from './flip.js';
import './compare.css';
import {Film} from './Film.jsx';

const url = (k, ext) => `${import.meta.env.BASE_URL}media/${k}.${ext}`;

function Seg({cur, set, opts}) {
  return <div className="seg" role="group" aria-label="Device">
    {opts.map(([v, t]) => <button key={v} type="button" aria-pressed={v === cur} onClick={() => set(v)}>{t}</button>)}
  </div>;
}

/* one side: a single recording of all the steps, so nothing reloads when the step changes */
function Side({side, label, k, desk, text, refEl, on, toggle}) {
  return <figure className={`cmp-side ${side}`}>
    <figcaption>
      <b>{label}</b>
      <span className="cmp-text">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={text} initial={{opacity: 0, y: 6}} animate={{opacity: 1, y: 0}} exit={{opacity: 0, y: -6}} transition={{duration: 0.22, ease: EASE}}>{text}</motion.span>
        </AnimatePresence>
      </span>
    </figcaption>
    {(() => {
      const screen = <div className="scr" style={{'--ar': desk ? 1.6 : PHONE_AR}}>
        <Film key={k} k={k} videoRef={refEl} src={url(k, 'mp4')} poster={url(k, 'jpg')} label={`${label}: screen recording`} />
        <button type="button" className="vtap" onClick={toggle} aria-label={`${on ? 'Pause' : 'Play'} both recordings. ${label}: ${text}`} />
      </div>;
      return desk ? <div className="desk"><div className="bar"><i /><i /><i /></div>{screen}</div> : <div className="phone">{screen}</div>;
    })()}
  </figure>;
}

/* old and new side by side, playing the same path in step. Nothing here reacts to the wheel: the page scrolls as usual. */
export function BeforeAfter({slug}) {
  const data = COMPARE[slug];
  const [dev, setDev] = useState('mobile');
  const [i, setI] = useState(0);
  const [seen, setSeen] = useState(false);
  const [on, setOn] = useState(() => !calm()); // with reduced motion it waits until a step is picked
  const [jump, setJump] = useState(false);
  const root = useRef(null), before = useRef(null), after = useRef(null);
  const set = data[dev], desk = dev === 'desktop';
  const starts = CHAPTERS[`${slug}-${dev}-new`];

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), {rootMargin: '80px 0px'});
    io.observe(root.current);
    return () => io.disconnect();
  }, []);

  // the "after" video is the clock; the "before" one follows it by nudging its speed, with a seek only if far off
  useEffect(() => {
    const a = before.current, b = after.current;
    let raf = 0;
    const paint = () => {
      const t = b.currentTime;
      let n = starts.length - 1; while (n > 0 && t < starts[n]) n--;
      setI(n);
    };
    const restart = () => { a.currentTime = 0; b.currentTime = 0; a.play().catch(() => {}); b.play().catch(() => {}); };
    const again = () => { if (seen && on) restart(); };
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (b.ended) restart();
      else { // a browser can pause or refuse to start a muted video (hidden tab, power saving): try again
        if (b.paused) b.play().catch(() => {});
        if (a.paused && !a.ended) a.play().catch(() => {});
      }
      const d = a.currentTime - b.currentTime;
      // a new rate on every frame makes the follower stutter: leave small drift alone, then correct gently
      const rate = Math.abs(d) < 0.08 || Math.abs(d) > 0.35 ? 1 : d > 0 ? 0.95 : 1.05;
      if (Math.abs(d) > 0.35) a.currentTime = b.currentTime;
      if (a.playbackRate !== rate) a.playbackRate = rate;
      paint();
    };
    if (seen && on) {
      a.play().catch(() => {}); b.play().catch(() => {});
      raf = requestAnimationFrame(tick);
    } else { a.pause(); b.pause(); }
    b.addEventListener('seeked', paint);
    b.addEventListener('ended', again);
    return () => { cancelAnimationFrame(raf); b.removeEventListener('seeked', paint); b.removeEventListener('ended', again); };
  }, [seen, on, dev]);

  const pick = (n) => {
    const t = starts[n] + (n ? 0.3 : 0); // past the dissolve from the previous step
    setJump(true); setI(n);
    setTimeout(() => {
      [before.current, after.current].forEach((v) => { v.currentTime = t; });
      setOn(true);
      setTimeout(() => setJump(false), 120);
    }, 140); // fade out, move, fade in
  };

  return <div className={`cmp${desk ? ' is-desk' : ''}${jump ? ' is-jump' : ''}`} ref={root}>
    {data.desktop && <Seg cur={dev} set={(d) => { setDev(d); setI(0); }} opts={[['mobile', 'Mobile'], ['desktop', 'Desktop']]} />}
    <div className="cmp-stage">
      <Side side="before" label="Before" k={`${slug}/cmp-old-${desk ? 'd' : 'm'}`} desk={desk} text={set[i]?.was} refEl={before} on={on} toggle={() => setOn((v) => !v)} />
      <Side side="after" label="After" k={`${slug}/cmp-new-${desk ? 'd' : 'm'}`} desk={desk} text={set[i]?.now} refEl={after} on={on} toggle={() => setOn((v) => !v)} />
    </div>
    <ol className="cmp-steps" aria-label="Steps">
      {set.map((st, n) => <li key={dev + st.t}>
        <button type="button" className="press" aria-current={n === i ? 'step' : undefined} onClick={() => pick(n)}>
          {st.t}
        </button>
      </li>)}
    </ol>
  </div>;
}
