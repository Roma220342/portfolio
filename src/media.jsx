import {useEffect, useRef, useState} from 'react';
import {VIDEOS} from './content.js';
import DIMS from './dims.json';
import {Icon} from './icons.jsx';
import {Film} from './Film.jsx';

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const ar = (k, d = 0.458) => { const v = DIMS[k]; return v ? v[0] / v[1] : d; };
const isVid = (k) => VIDEOS.has(k);
const url = (k, ext) => `${import.meta.env.BASE_URL}media/${k}.${ext}`;

/* where each clip was when its page left, so the same clip continues on the next page */
export const clipTime = new Map();

/* Loads a little before it comes into view and plays only while it can be seen, so few clips run at once.
   With reduced motion it waits for a tap. */
export function Video({k, eager = false, label = ''}) {
  const video = useRef(null), box = useRef(null), [paused, setPaused] = useState(true), still = calm();
  const held = useRef(false), [linked, setLinked] = useState(true); // held: paused by the visitor; inside a link a tap opens the case instead
  useEffect(() => setLinked(!!box.current.closest('a')), []);
  const load = () => { const v = video.current; if (!v.getAttribute('src')) { v.preload = 'auto'; v.src = url(k, 'mp4'); const t = clipTime.get(k); if (t) v.currentTime = t; } };
  useEffect(() => {
    const v = video.current;
    let seen = false, timer = 0;
    const play = () => { if (seen && !still && !held.current && v.paused && !document.hidden) v.play().catch(() => {}); };
    const on = () => setPaused(false);
    const off = () => { setPaused(true); if (seen && !still) { clearTimeout(timer); timer = setTimeout(play, 250); } }; // the browser paused it by itself: go on
    v.addEventListener('play', on); v.addEventListener('pause', off); v.addEventListener('canplay', play);
    document.addEventListener('visibilitychange', play);
    if (eager) load();
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { load(); near.disconnect(); } }, {rootMargin: '700px 0px'});
    const view = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) { load(); play(); } else if (!v.paused) v.pause();
    }, {threshold: 0.1});
    near.observe(box.current); view.observe(box.current);
    return () => {
      seen = false; clearTimeout(timer); near.disconnect(); view.disconnect();
      v.removeEventListener('play', on); v.removeEventListener('pause', off); v.removeEventListener('canplay', play);
      document.removeEventListener('visibilitychange', play);
      if (v.currentTime) clipTime.set(k, v.currentTime);
    };
  }, [k, still]);
  const toggle = (e) => {
    e.preventDefault(); e.stopPropagation();
    load(); const v = video.current;
    held.current = !v.paused;
    if (v.paused) v.play().catch(() => {}); else v.pause();
  };
  const name = `${paused ? 'Play' : 'Pause'} video${label ? `: ${label}` : ''}`;
  return <>
    <span className="film" ref={box} aria-hidden="true" />
    <Film k={k} videoRef={video} poster={url(k, 'jpg')} loop />
    {still && <button type="button" className="vplay press" onClick={toggle} aria-label={name}>{Icon[paused ? 'play' : 'pause']}</button>}
    {!still && !linked && <button type="button" className="vtap" onClick={toggle} aria-label={name} />}
  </>;
}

export function Shot({k, alt = '', eager}) {
  if (isVid(k)) return <Video k={k} eager={eager} label={alt} />;
  const d = DIMS[k] || [];
  return <img src={url(k, 'webp')} alt={alt} width={d[0]} height={d[1]} loading={eager ? 'eager' : 'lazy'} decoding="async" />;
}

/* every phone has the same screen shape; a screen taller than that (a full-page capture) shows its top and stays still */
export const PHONE_AR = 0.4615, DESK_AR = 1.6;
function Top({k, alt, eager}) {
  const d = DIMS[k] || [];
  return <img className="top" src={url(k, 'webp')} alt={alt} width={d[0]} height={d[1]} loading={eager ? 'eager' : 'lazy'} decoding="async" />;
}
export const Phone = ({k, alt, eager}) => {
  const tall = !isVid(k) && ar(k) < PHONE_AR * 0.9;
  return <div className="phone"><div className="scr" style={{'--ar': PHONE_AR}}>{tall ? <Top k={k} alt={alt} eager={eager} /> : <Shot k={k} alt={alt} eager={eager} />}</div></div>;
};
/* on a phone a desktop screen is too small to read, so a tap opens it whole */
function Zoom({k, alt}) {
  const q = '(max-width: 900px)', [narrow, setNarrow] = useState(() => matchMedia(q).matches);
  useEffect(() => { const m = matchMedia(q), on = () => setNarrow(m.matches); m.addEventListener('change', on); return () => m.removeEventListener('change', on); }, []);
  if (!narrow || isVid(k)) return null;
  return <a className="zoom" href={url(k, 'webp')} target="_blank" rel="noopener" aria-label={`${alt || 'Screen'}, open full size`}><span>{Icon.out}</span></a>;
}
export const Desk = ({k, alt, eager}) => {
  const tall = !isVid(k) && ar(k, DESK_AR) < DESK_AR * 0.8;
  return <div className="desk"><div className="bar"><i /><i /><i /></div><div className="scr" style={{'--ar': tall ? DESK_AR : ar(k, DESK_AR).toFixed(4)}}>{tall ? <Top k={k} alt={alt} eager={eager} /> : <Shot k={k} alt={alt} eager={eager} />}<Zoom k={k} alt={alt} /></div></div>;
};

/* the case in 20 seconds: a wide cut on desktop, an upright one on a phone */
function Promo({slug, label}) {
  const q = '(max-width: 900px)', [up, setUp] = useState(() => matchMedia(q).matches);
  useEffect(() => { const m = matchMedia(q), on = () => setUp(m.matches); m.addEventListener('change', on); return () => m.removeEventListener('change', on); }, []);
  const k = `${slug}/promo${up ? '' : '-wide'}`;
  return <div className="promo"><div className="scr" style={{'--ar': up ? 0.8 : 1.6}}><Video key={k} k={k} label={label} /></div></div>;
}

export function Media({m, alt = '', eager}) {
  if (!m) return null;
  if (m.phone) return <Phone k={m.phone} alt={alt} eager={eager} />;
  if (m.phones) return <div className="phones">{m.phones.map((k) => <Phone key={k} k={k} alt={alt} eager={eager} />)}</div>;
  if (m.desk) return <Desk k={m.desk} alt={alt} eager={eager} />;
  if (m.map) return ( // a big board: shown whole, opens full size on tap
    <a className="map" href={url(`${m.map}-full`, 'webp')} target="_blank" rel="noopener" aria-label={`${alt}, open full size`}><Shot k={m.map} alt={alt} eager={eager} /></a>
  );
  if (m.promo) return <Promo slug={m.promo} label={alt} />;
  if (m.duo) return <div className="duo"><Desk k={m.duo[0]} alt={alt} eager={eager} /><Phone k={m.duo[1]} alt={alt} eager={eager} /></div>;
  return null;
}

/* the cover: same calm background for every case; the screens sit inside with room around them */
export function Cover({c, hero}) {
  const m = c.cover;
  if (m.type) return (
    <div className="cov type">
      <span className="chips"><em>Site map</em><em>Flows</em><em>Dashboard</em></span>
      <b>{hero ? 'Screens will be added here' : c.intro[0]}</b>
    </div>
  );
  return <div className={`cov ${m.duo ? 'is-duo' : m.phones ? 'is-pair' : m.desk ? 'is-desk' : 'is-one'}`}><Media m={m} alt={`${c.title} screen`} eager={hero} /></div>;
}
