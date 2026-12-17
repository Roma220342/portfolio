import {useEffect, useRef, useState} from 'react';
import Lenis from 'lenis';
import {CASES} from './content.js';
import {Home, Case} from './pages.jsx';
import {takeOff} from './flip.js';
import {calm} from './media.jsx';

const route = () => { const s = location.hash.replace(/^#\/?/, ''); return CASES[s] ? s : ''; };
let lenis = null;
const scrollTo = (y) => { if (lenis) lenis.scrollTo(y, {immediate: true, force: true}); else window.scrollTo(0, y); };

export default function App() {
  const [page, setPage] = useState(() => ({slug: route(), from: null, n: 0}));
  const homeY = useRef(0), cur = useRef(page.slug);

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    // smooth, weighted scrolling with the wheel; touch keeps the native feel
    if (!calm()) lenis = new Lenis({autoRaf: true, lerp: 0.17, wheelMultiplier: 1, smoothWheel: true});
    const onHash = () => {
      const next = route(), was = cur.current;
      if (next === was) return;
      if (!was) homeY.current = window.scrollY;
      // note where the cover is now, so the next page can fly it into place
      takeOff(document.querySelector(next ? `[data-cover="${next}"]` : '[data-hero]'));
      cur.current = next;
      setPage((p) => ({slug: next, from: was, n: p.n + 1}));
    };
    addEventListener('hashchange', onHash);
    return () => { removeEventListener('hashchange', onHash); lenis?.destroy(); lenis = null; };
  }, []);

  // a new page: hand the keyboard and screen readers its start, not the link that is gone
  useEffect(() => { if (page.n) document.getElementById('main').focus({preventScroll: true}); }, [page.n]);

  return (
    <main id="main" tabIndex={-1}>
      {page.slug
        ? <Case key={page.n} slug={page.slug} scrollTo={scrollTo} />
        : <Home key={page.n} from={page.from} homeY={page.from ? homeY.current : 0} scrollTo={scrollTo} />}
    </main>
  );
}
