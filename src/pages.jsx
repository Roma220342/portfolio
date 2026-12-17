import {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {motion} from 'motion/react';
import {animate} from 'motion';
import {SITE, CASES, ORDER, MORE} from './content.js';
import {Cover, Media, Phone, Desk, calm} from './media.jsx';
import {Icon} from './icons.jsx';
import {Run} from './Run.jsx';
import {land, inFlight, EASE, SOFT} from './flip.js';
import OtterPond from './OtterPond.jsx';
import {Shore, warm} from './Shore.jsx';

const ALL = [...ORDER, ...MORE];

/* appears once when it scrolls into view; `still` keeps it in place (a cover is about to fly into it) */
const Appear = ({as = 'div', still, d = 0, children, ...rest}) => {
  const M = motion[as];
  return <M {...rest} initial={still ? false : {opacity: 0, y: 20}} whileInView={{opacity: 1, y: 0}} viewport={{once: true, amount: 0.15}}
    transition={{duration: 0.45, ease: SOFT, delay: d}}>{children}</M>;
};

/* headline words rise from under a mask, one after another */
const Words = ({text}) => text.split(' ').flatMap((w, i) => [
  <span className="rise" key={i}><span style={{'--i': i}}>{w}</span></span>, ' ',
]);
const Fade = ({d = 0.15, className, children, as = 'div', ...rest}) => {
  const M = motion[as];
  return <M className={className} initial={{opacity: 0, y: 16}} animate={{opacity: 1, y: 0}} transition={{duration: 0.45, ease: SOFT, delay: d}} {...rest}>{children}</M>;
};

export function Card({slug, big, label}) {
  const c = CASES[slug];
  return (
    <a className={`card press${big ? ' big' : ''}`} href={`#/${slug}`} onPointerDown={() => warm(c.shore)}>
      {label}
      <div className="media" data-cover={slug}><Cover c={c} /><Shore tint={c.shore} /></div>
      <div className="txt"><div><h3>{c.title}</h3><p>{c.card}</p></div><span className="go">{Icon.right}</span></div>
    </a>
  );
}

const Foot = ({about}) => (
  <footer className="foot wrap" id="contact">
    <h2>Get in touch</h2>
    {about && <p className="lead">{about}</p>}
    <div className="links">
      <a className="pill main press" href={`mailto:${SITE.email}`}>{Icon.mail}{SITE.email}</a>
    </div>
    <div className="fine"><span>© 2026 {SITE.name}</span><span>Designed by me, built with Claude</span></div>
  </footer>
);

export function Home({from, homeY, scrollTo}) {
  useLayoutEffect(() => {
    document.title = `${SITE.name}, ${SITE.title.toLowerCase()}`;
    scrollTo(homeY);
    if (from) land(document.querySelector(`[data-cover="${from}"]`));
  }, []);
  return <>
    <header className="top"><div className="wrap">
      <a className="mark" href="#/">{SITE.name}</a>
      <a className="mail" href={`mailto:${SITE.email}`}>{SITE.email}</a>
    </div></header>
    <section className="intro wrap">
      <h1><Words text={SITE.title} /></h1>
      <Fade as="p" d={0.2} className="lead">{SITE.lead}</Fade>
      <Fade as="p" d={0.26} className="experience">{SITE.experience}</Fade>
      <OtterPond />
    </section>
    <section className="work wrap" aria-labelledby="work-h">
      <h2 id="work-h">Selected work</h2>
      <div className="grid">{ORDER.map((s, i) => <Appear key={s} className={i ? 'cell' : 'cell big'} still={!!from} d={i && (i - 1) % 2 * 0.05}><Card slug={s} big={!i} /></Appear>)}</div>
    </section>
    <section className="more wrap" aria-labelledby="more-h">
      <h2 id="more-h">More work</h2>
      <div className="grid three">{MORE.map((s, i) => <Appear key={s} className="cell" still={!!from} d={i % 3 * 0.04}><Card slug={s} /></Appear>)}</div>
    </section>
    <Foot about={SITE.about} />
  </>;
}

/* screens in a sideways strip; a string is a phone screen, {desk, cap} a desktop screen with a caption */
function Gallery({c}) {
  const strip = useRef(null);
  const anim = useRef(null), target = useRef(null);
  const [fits, setFits] = useState(false);
  useLayoutEffect(() => { // all screens fit between the heading's edges (shrunk if need be): no scrolling then
    const el = strip.current;
    const fit = () => {
      el.style.removeProperty('--fit');
      const s = getComputedStyle(el), kids = [...el.children];
      const room = el.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight) - parseFloat(s.columnGap) * (kids.length - 1);
      const k = room / kids.reduce((w, n) => w + n.getBoundingClientRect().width, 0);
      const h = Math.floor(kids[0].offsetHeight * Math.min(k, 1));
      const ok = k >= 1 || h >= 420; // smaller than this and the screens can't be read: scroll instead
      if (ok && k < 1) el.style.setProperty('--fit', `${h}px`);
      if (ok) el.scrollLeft = 0;
      setFits(ok);
    };
    fit();
    addEventListener('resize', fit);
    return () => removeEventListener('resize', fit);
  }, [c]);
  const go = (dir) => { // to the next or previous screen; quick taps keep counting from where the last one was heading
    const el = strip.current, pad = parseFloat(getComputedStyle(el).paddingLeft) || 0;
    const xs = [...el.children].map((n) => n.offsetLeft - el.offsetLeft - pad);
    const from = anim.current ? target.current : el.scrollLeft;
    const now = xs.reduce((b, x, i) => (Math.abs(x - from) < Math.abs(xs[b] - from) ? i : b), 0);
    const to = xs[Math.max(0, Math.min(xs.length - 1, now + dir))];
    anim.current?.stop();
    if (calm()) { anim.current = null; el.scrollLeft = to; return; }
    el.style.scrollSnapType = 'none'; // snapping would fight the animation
    target.current = to;
    const a = animate(el.scrollLeft, to, {duration: 0.6, ease: EASE, onUpdate: (v) => { el.scrollLeft = v; }});
    anim.current = a;
    a.then(() => { if (anim.current === a) { anim.current = null; el.style.scrollSnapType = ''; } });
  };
  return (
    <section className="gallery" aria-label="Screens">
      {c.galleryTitle && <Fade as="h2" className="gal-h wrap">{c.galleryTitle}</Fade>}
      <div className={`strip${fits ? ' fits' : ''}`} ref={strip} tabIndex={fits ? -1 : 0}>
        {c.gallery.map((g) => typeof g === 'string'
          ? <Phone key={g} k={g} alt={`${c.title} screen`} />
          : <figure key={g.desk} className="shot"><Desk k={g.desk} alt={g.cap} /><figcaption>{g.cap}</figcaption></figure>)}
      </div>
      <div className="gal-bar wrap" hidden={fits}>
        <p className="hint">Scroll sideways to see all screens</p>
        <span className="gal-nav">
          <button type="button" className="go press" aria-label="Previous screens" onClick={() => go(-1)}>{Icon.left}</button>
          <button type="button" className="go press" aria-label="Next screens" onClick={() => go(1)}>{Icon.right}</button>
        </span>
      </div>
    </section>
  );
}

/* on a narrow screen the button would lie on the text, so it leaves on the way down and returns on the way up (styles.css) */
function Back() {
  const [away, setAway] = useState(false);
  useEffect(() => {
    let last = scrollY;
    const on = () => {
      const y = scrollY;
      if (y < 120) setAway(false); else if (Math.abs(y - last) < 8) return; else setAway(y > last);
      last = y;
    };
    addEventListener('scroll', on, {passive: true});
    return () => removeEventListener('scroll', on);
  }, []);
  return <a className={`back press${away ? ' away' : ''}`} href="#/" aria-label="Back to all work">{Icon.left}</a>;
}

export function Case({slug, scrollTo}) {
  const c = CASES[slug], next = ALL[(ALL.indexOf(slug) + 1) % ALL.length], hero = useRef(null);
  const [flew] = useState(inFlight);
  useLayoutEffect(() => {
    document.title = `${c.title}, ${SITE.name}`;
    scrollTo(0);
    land(hero.current);
  }, []);
  return <>
    <Back />
    <section className="cover wrap">
      <Fade as="p" d={0.05} className="kind">{c.kind}</Fade>
      <h1><Words text={c.title} /></h1>
      <Fade as="p" d={0.12} className="lead">{c.lead}</Fade>
      {(c.link || c.figma || c.siteMap) && <Fade d={0.18} className="links-row">
        {c.link && <a className="pill main press live" href={c.link} target="_blank" rel="noopener">{c.linkLabel || 'Open the live store'}{Icon.out}</a>}
        {c.figma && <a className="pill press live" href={c.figma} target="_blank" rel="noopener">Open in Figma{Icon.out}</a>}
        {c.siteMap && <a className="pill press live" href={c.siteMap} target="_blank" rel="noopener">Open the site map{Icon.out}</a>}
      </Fade>}
      <motion.div className="hero-wrap" initial={flew ? false : {opacity: 0, y: 20}} animate={{opacity: 1, y: 0}} transition={{duration: 0.5, ease: SOFT, delay: 0.12}}>
        <div className="hero" ref={hero} data-hero><Cover c={c} hero /><Shore tint={c.shore} eager /></div>
      </motion.div>
    </section>

    {c.intro && <Appear as="section" className="statement wrap"><h2>{c.intro[0]}</h2><p className="lead">{c.intro[1]}</p>{c.facts && <dl className="facts">{c.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}</Appear>}
    {c.result && <Appear as="section" className="result wrap"><div className="n">{c.result.n}</div><h2>{c.result.h}</h2><p className="lead">{c.result.p}</p></Appear>}

    {c.steps && <Run steps={c.steps} />}

    {(c.after || []).map((b) => (
      <Appear as="section" className="block wrap" key={b.h}>
        <h2>{b.h}</h2><p className="lead">{b.p}</p>
        {b.rows && <dl className="facts wide">{b.rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
        {b.link && <a className="pill main press live" href={b.link} target="_blank" rel="noopener">{b.linkLabel}{Icon.out}</a>}
        {b.m && <div className="figure"><Media m={b.m} alt={b.h} /></div>}
      </Appear>
    ))}

    {c.gallery && <Gallery c={c} />}

    <Appear as="section" className="next wrap"><Card slug={next} big label={<p className="label">Next case</p>} /></Appear>
    <Foot />
  </>;
}
