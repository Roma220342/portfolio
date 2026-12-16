import {useLayoutEffect, useRef} from 'react';
import {motion} from 'motion/react';
import {Media} from './media.jsx';
import {Icon} from './icons.jsx';
import {BeforeAfter} from './BeforeAfter.jsx';
import {SOFT} from './flip.js';
import {inkTile} from './Shore.jsx';

const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const narrow = () => matchMedia('(max-width: 900px)').matches;

const rise = {hidden: {opacity: 0, y: 18}, show: {opacity: 1, y: 0}};
const Reveal = ({className, children, delay = 0}) => (
  <motion.div className={className} variants={rise} transition={{duration: 0.45, ease: SOFT, delay}}>{children}</motion.div>
);

function Row({s}) {
  const view = {initial: 'hidden', whileInView: 'show', viewport: {once: true, amount: 0.2}};
  if (s.ba) return (
    <motion.div className="row wide" {...view}>
      <Reveal className="txt"><h2>Before and after</h2><p>The same path in the old and the new version, side by side.</p></Reveal>
      <Reveal className="med" delay={0.05}><BeforeAfter slug={s.ba} /></Reveal>
    </motion.div>
  );
  const txt = (
    <Reveal className="txt">
      <h2>{s.h}</h2><p>{s.p}</p>
      {s.link && <a className="pill main press live" href={s.link} target="_blank" rel="noopener">{s.linkLabel}{Icon.out}</a>}
      {s.list && <ol className="list">{s.list.map((t, n) => <li key={t}><span>{n + 1}</span>{t}</li>)}</ol>}
      {s.drop && <p className="drop">{Icon.drop}<span><b>Dropped:</b> {s.drop}</span></p>}
    </Reveal>
  );
  if (!s.m) return <motion.div className="row solo" {...view}>{txt}</motion.div>;
  const wide = s.m.desk || s.m.map; // desktop screens and boards need the full width to be readable
  return <motion.div className={wide ? 'row wide' : 'row'} {...view}>{txt}<Reveal className="med" delay={0.05}><Media m={s.m} alt={s.h} /></Reveal></motion.div>;
}

/* rows joined by one arrow that draws itself as you scroll */
export function Run({steps}) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const run = ref.current, svg = run.querySelector('svg');
    const path = svg.querySelector('.path'), ghost = svg.querySelector('.ghost'), tip = svg.querySelector('.tip'), g = svg.querySelector('.nodes');
    const rows = [...run.querySelectorAll(':scope > .row')];
    let len = 0, ys = [], nodes = [], raf = 0, shown = 0;
    const build = () => {
      const R = run.getBoundingClientRect(), n = narrow(), cx = R.width / 2, x0 = n ? 10 : cx;
      const pts = rows.map((r, k) => {
        const rr = r.getBoundingClientRect(), y0 = rr.top - R.top;
        if (n) return [10, y0 + 70];
        if (r.classList.contains('solo') || r.classList.contains('wide')) return [cx, y0 + 30];
        return [cx + (k % 2 ? 36 : -36), y0 + rr.height / 2];
      });
      const y0 = 28; // clear of the line above
      let d = `M ${x0} ${y0}`, prev = [x0, y0];
      pts.forEach((q) => { const h = (q[1] - prev[1]) / 2; d += ` C ${prev[0]} ${prev[1] + h} ${q[0]} ${q[1] - h} ${q[0]} ${q[1]}`; prev = q; });
      const endY = R.height - 20; d += ` C ${prev[0]} ${prev[1] + (endY - prev[1]) / 2} ${x0} ${endY - 60} ${x0} ${endY}`;
      path.setAttribute('d', d); ghost.setAttribute('d', d);
      len = path.getTotalLength(); path.style.strokeDasharray = `${len} ${len}`;
      ys = Array.from({length: 401}, (_, k) => path.getPointAtLength(len * k / 400).y);
      g.innerHTML = pts.map((q) => `<circle class="node" cx="${q[0]}" cy="${q[1]}" r="8"/>`).join('');
      nodes = [...g.children].map((el, k) => [el, pts[k][1]]);
    };
    const draw = () => {
      raf = 0;
      const R = run.getBoundingClientRect(), target = clamp(innerHeight * 0.62 - R.top, 0, R.height);
      let k = ys.findIndex((y) => y >= target); if (k < 0) k = 400;
      const goal = len * k / 400;
      shown = Math.abs(goal - shown) < 0.5 || matchMedia('(prefers-reduced-motion: reduce)').matches ? goal : shown + (goal - shown) * 0.35;
      if (shown !== goal) raf = requestAnimationFrame(draw);
      const at = shown, a = path.getPointAtLength(at), b = path.getPointAtLength(Math.max(0, at - 3));
      path.style.strokeDashoffset = len - at;
      tip.style.opacity = path.style.opacity = at > 10 ? 1 : 0; // stays at the end too, so the route reads as an arrow
      tip.setAttribute('transform', `translate(${a.x} ${a.y}) rotate(${Math.atan2(a.y - b.y, a.x - b.x) * 180 / Math.PI})`);
      nodes.forEach(([el, y]) => el.classList.toggle('on', y <= a.y + 2));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(draw); };
    const ro = new ResizeObserver(() => { build(); draw(); });
    ro.observe(run); build(); draw();
    addEventListener('scroll', onScroll, {passive: true});
    return () => { ro.disconnect(); removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, [steps]);
  return (
    <section className="run wrap" ref={ref} aria-label="How it was made">
      <svg aria-hidden="true"><defs><pattern id="water-ink" width="96" height="96" patternUnits="userSpaceOnUse"><image href={inkTile()} width="96" height="96" /></pattern></defs><path className="ghost" /><path className="path" /><path className="tip" d="M-8 -8 L2 0 L-8 8" /><g className="nodes" /></svg>
      {steps.map((s, i) => <Row key={i} s={s} />)}
    </section>
  );
}
