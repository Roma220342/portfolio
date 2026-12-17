import {useEffect, useId, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {AnimatePresence, motion, useInView, useMotionValue, useReducedMotion} from 'motion/react';
import {Fish, Otter, Stones, Tracks} from './pondArt.jsx';
import {addFish, addOtter, addRipple, createPond, paintRipples, paintWater, stepPond} from './pond.js';
import {createReedsRenderer, createWaterRenderer, paintSurfaceGrain} from './pondWater.js';
import './otterPond.css';

const lines = [
  'Hi, human!', 'I saw that splash.', 'This is my favorite rock.', 'Watch my paws!',
  'Just floating by.', 'Did someone say fish?', 'The water is lovely.', 'Catch me if you can!',
];
let discoveredControls = {fish: false, tracks: false};

function ControlGlow({visible, used, reduced, delay}) {
  const show = visible && !used;
  return <motion.span className="pond-control-glow" aria-hidden="true" initial={{opacity: 0}}
    animate={{opacity: show ? (reduced ? .22 : [0, .76, .17, .54, .22]) : 0}}
    transition={show && !reduced
      ? {duration: 1.55, delay, times: [0, .24, .47, .72, 1], ease: 'easeInOut'}
      : {duration: reduced ? 0 : .2}} />;
}

export default function OtterPond() {
  const instructionsId = useId();
  const surface = useRef(null);
  const waterCanvas = useRef(null);
  const fluidCanvas = useRef(null);
  const grainCanvas = useRef(null);
  const reedsCanvas = useRef(null);
  const rippleCanvas = useRef(null);
  const [scene] = useState(createPond);
  const [otters, setOtters] = useState(() => [...scene.otters]);
  const [fish, setFish] = useState([]);
  const [eating, setEating] = useState([]);
  const [speech, setSpeech] = useState(null);
  const [armed, setArmed] = useState(false);
  const [dragging, setDragging] = useState(false);
  const ghostX = useMotionValue(0);
  const ghostY = useMotionValue(0);
  const reduceMotion = useReducedMotion();
  const [discovered, setDiscovered] = useState(discoveredControls);
  const fishControl = useRef(null);
  const tracksControl = useRef(null);
  const fishInView = useInView(fishControl, {once: true, amount: .75});
  const tracksInView = useInView(tracksControl, {once: true, amount: .75});
  const fishOrigin = useRef(null);
  const fishDrag = useRef(null);
  const skipFishClick = useRef(false);
  const waterPress = useRef(null);
  const lastRipple = useRef(null);
  const lastLine = useRef(-1);
  const speechId = useRef(0);

  function dismissGlow(control) {
    if (discoveredControls[control]) return;
    discoveredControls = {...discoveredControls, [control]: true};
    setDiscovered(discoveredControls);
  }

  useEffect(() => () => fishDrag.current?.abort(), []);
  useEffect(() => {
    if (!speech) return;
    const id = window.setTimeout(() => setSpeech(null), 3100);
    return () => window.clearTimeout(id);
  }, [speech]);

  useEffect(() => {
    const node = surface.current;
    const ripples = rippleCanvas.current;
    const ctx = ripples.getContext('2d');
    const water = waterCanvas.current;
    const fluid = fluidCanvas.current;
    const reeds = createReedsRenderer(reedsCanvas.current);
    let renderer = createWaterRenderer(fluid);
    let frame = 0, resizeFrame = 0, previous = 0, inView = false, hadRipples = false;
    let paintedWidth = 0, paintedHeight = 0;
    const onExpire = id => setFish(items => items.filter(({item}) => item.id !== id));
    const onCatch = (otter, fishId) => {
      setEating(ids => [...ids, otter]);
      onExpire(fishId);
    };
    const onEatingEnd = otter => setEating(ids => ids.filter(id => id !== otter));

    function resizeWater(width, height) {
      fluid.hidden = !renderer;
      water.hidden = Boolean(renderer);
      if (renderer) {
        renderer.resize(width, height);
        renderer.draw(scene, reduceMotion);
      } else {
        paintWater(water, width, height);
      }
    }

    function onContextLost(event) {
      event.preventDefault();
      renderer = null;
      resizeWater(scene.width, scene.height);
    }

    function onContextRestored() {
      renderer = createWaterRenderer(fluid);
      resizeWater(scene.width, scene.height);
    }

    function resize() {
      resizeFrame = 0;
      const {clientWidth: width, clientHeight: height} = node;
      if (!width || !height || width === paintedWidth && height === paintedHeight) return;
      paintedWidth = scene.width = width;
      paintedHeight = scene.height = height;
      resizeWater(width, height);
      paintSurfaceGrain(grainCanvas.current, width, height);
      reeds?.resize(width, height);
      reeds?.draw(scene.time, reduceMotion);
      if (ctx) {
        const ratio = Math.min(window.devicePixelRatio || 1, 1.25, Math.sqrt(580000 / (width * height)));
        ripples.width = Math.max(1, Math.round(width * ratio));
        ripples.height = Math.max(1, Math.round(height * ratio));
        ctx.setTransform(ripples.width / width, 0, 0, ripples.height / height, 0, 0);
      }
      stepPond(scene, 0, reduceMotion, onCatch, onExpire, onEatingEnd);
    }

    function tick(now) {
      frame = 0;
      if (!inView || document.hidden) return;
      const dt = Math.min((now - (previous || now)) / 1000, .045);
      previous = now;
      stepPond(scene, dt, reduceMotion, onCatch, onExpire, onEatingEnd);
      renderer?.draw(scene, reduceMotion);
      reeds?.draw(scene.time, reduceMotion);
      if (ctx && (scene.ripples.length || hadRipples)) paintRipples(ctx, scene, reduceMotion);
      hadRipples = scene.ripples.length > 0;
      frame = window.requestAnimationFrame(tick);
    }

    function refreshVisibility() {
      const playing = inView && !document.hidden;
      node.dataset.running = String(playing);
      if (!playing) {
        window.cancelAnimationFrame(frame);
        frame = previous = 0;
      } else if (!frame) {
        frame = window.requestAnimationFrame(tick);
      }
    }

    const size = new ResizeObserver(() => {
      if (!resizeFrame) resizeFrame = window.requestAnimationFrame(resize);
    });
    const view = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      refreshVisibility();
    }, {threshold: .01});
    resize();
    size.observe(node);
    view.observe(node);
    document.addEventListener('visibilitychange', refreshVisibility);
    fluid.addEventListener('webglcontextlost', onContextLost);
    fluid.addEventListener('webglcontextrestored', onContextRestored);
    return () => {
      size.disconnect();
      view.disconnect();
      window.cancelAnimationFrame(frame);
      window.cancelAnimationFrame(resizeFrame);
      document.removeEventListener('visibilitychange', refreshVisibility);
      fluid.removeEventListener('webglcontextlost', onContextLost);
      fluid.removeEventListener('webglcontextrestored', onContextRestored);
      renderer?.dispose();
    };
  }, [scene, reduceMotion]);

  function point(event) {
    const box = surface.current.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    return {x, y, box, inside: x >= 0 && x <= 1 && y >= 0 && y <= 1};
  }

  function toss(event, origin) {
    const at = point(event);
    if (!at.inside) return;
    const item = addFish(scene, at);
    const from = origin ?? {x: event.clientX, y: event.clientY + 14};
    const dx = from.x - at.box.left - item.x * at.box.width;
    const dy = from.y - at.box.top - item.y * at.box.height;
    setFish(active => [...active.filter(f => scene.fish.includes(f.item)), {item, dx, dy}]);
    if (reduceMotion) land(item);
  }

  function land(item) {
    if (item.landed !== null || !scene.fish.includes(item)) return;
    item.landed = scene.time;
    addRipple(scene, item.x, item.y, .86, true);
    setFish(items => items.map(f => f.item === item ? {...f, settled: true} : f));
  }

  function waterAction(event) {
    if (armed) {
      toss(event, fishOrigin.current);
      setArmed(false);
      return;
    }
    const at = point(event);
    if (at.inside) addRipple(scene, at.x, at.y, 1.1);
  }

  function onWaterMove(event) {
    const start = waterPress.current;
    const {clientX: x, clientY: y, timeStamp: time} = event;
    if (start && Math.hypot(x - start.x, y - start.y) > 9) start.moved = true;
    if (event.pointerType !== 'mouse' && !start?.moved) return;
    const last = lastRipple.current;
    if (last && (time - last.time < 100 || Math.hypot(x - last.x, y - last.y) < 14)) return;
    const at = point(event);
    if (!at.inside) return;
    lastRipple.current = {x, y, time};
    addRipple(scene, at.x, at.y, start?.moved ? .44 : .26);
  }

  function startFishDrag(event) {
    if (event.button !== 0) return;
    const {clientX: x, clientY: y, pointerId} = event;
    const doc = event.currentTarget.ownerDocument;
    fishDrag.current?.abort();
    const controller = new AbortController();
    fishDrag.current = controller;
    skipFishClick.current = false;
    const options = {signal: controller.signal};
    let moved = false;
    doc.addEventListener('pointermove', move => {
      if (move.pointerId !== pointerId) return;
      if (!moved && Math.hypot(move.clientX - x, move.clientY - y) <= 8) return;
      ghostX.set(move.clientX);
      ghostY.set(move.clientY);
      if (!moved) {
        moved = true;
        dismissGlow('fish');
        setDragging(true);
      }
    }, options);
    doc.addEventListener('pointerup', up => {
      if (up.pointerId !== pointerId) return;
      controller.abort();
      setDragging(false);
      if (!moved) return;
      skipFishClick.current = true;
      toss(up);
      setArmed(false);
    }, options);
    doc.addEventListener('pointercancel', cancel => {
      if (cancel.pointerId !== pointerId) return;
      controller.abort();
      setDragging(false);
    }, options);
  }

  function selectFish(event) {
    if (skipFishClick.current && event.detail) {
      skipFishClick.current = false;
      return;
    }
    const box = event.currentTarget.getBoundingClientRect();
    dismissGlow('fish');
    fishOrigin.current = {x: box.left + box.width / 2, y: box.top + box.height / 2};
    setArmed(active => !active);
    if (event.detail === 0) surface.current.focus({preventScroll: true});
  }

  function speak(id) {
    const offset = 1 + Math.floor(Math.random() * (lines.length - 1));
    lastLine.current = (lastLine.current + offset) % lines.length;
    setSpeech({id, text: lines[lastLine.current], key: speechId.current++});
  }

  function inviteOtter() {
    const added = addOtter(scene);
    if (!added) return;
    dismissGlow('tracks');
    addRipple(scene, added.x, added.y, .36);
    setOtters([...scene.otters]);
  }

  const chasing = fish.some(f => f.settled);

  return (
    <motion.figure className="otter-pond" initial={reduceMotion ? false : {opacity: 0, y: 12}}
      animate={{opacity: 1, y: 0}} transition={{duration: reduceMotion ? 0 : .62, delay: reduceMotion ? 0 : .34}}>
      <div className="otter-pond-surface" ref={surface} role="group" tabIndex={0}
        aria-label={armed ? 'Drop the fish in the pond' : 'Otter pond'}
        aria-describedby={instructionsId} data-armed={armed} data-chasing={chasing}
        onPointerDown={event => {
          if (event.button === 0) waterPress.current = {x: event.clientX, y: event.clientY, moved: false};
        }}
        onPointerMove={onWaterMove} onPointerLeave={() => { lastRipple.current = null; }}
        onPointerCancel={() => { waterPress.current = null; }}
        onClick={event => {
          if (!waterPress.current?.moved) waterAction(event);
          waterPress.current = null;
        }}
        onKeyDown={event => {
          if (event.key === 'Escape') setArmed(false);
          if (event.target !== event.currentTarget || ![' ', 'Enter'].includes(event.key)) return;
          event.preventDefault();
          const box = surface.current.getBoundingClientRect();
          waterAction({clientX: box.left + box.width / 2, clientY: box.top + box.height / 2});
        }}>
        <canvas ref={waterCanvas} className="otter-water" aria-hidden="true" />
        <canvas ref={fluidCanvas} className="otter-fluid" aria-hidden="true" />
        <canvas ref={grainCanvas} className="otter-surface-grain" aria-hidden="true" />
        <Stones />
        <canvas ref={rippleCanvas} className="otter-ripples" aria-hidden="true" />
        {fish.map(({item, dx, dy}) => (
          <div key={item.id} className="pond-food" style={{left: `${item.x * 100}%`, top: `${item.y * 100}%`}}>
            <motion.div data-pond-fish initial={reduceMotion ? false : {x: dx, y: dy, rotate: -24, scale: .82}}
              animate={reduceMotion ? {opacity: 1} : {x: [dx, dx * .51, dx * .12, 0], y: [dy, dy * .44 - 34, -8, 0], rotate: [-24, 10, -15, -8], scale: [.85, 1.10, 1.02, 1]}}
              transition={{duration: reduceMotion ? 0 : .5, times: [0, .46, .84, 1], ease: ['easeOut', 'easeIn', 'easeOut']}}
              onAnimationComplete={() => land(item)}>
              <Fish size={28} />
            </motion.div>
          </div>
        ))}
        {otters.map(({id, visual}) => (
          <motion.div key={id} data-otter={id} className="otter-position"
            style={{x: visual.x, y: visual.y, opacity: visual.opacity}}>
            <motion.button type="button" className="pond-otter" style={{rotate: visual.rotate, scale: visual.scale}}
              aria-label="Listen to the otter" onPointerDown={event => event.stopPropagation()}
              onClick={event => { event.stopPropagation(); speak(id); }}>
              <svg width="86" height="86" viewBox="0 0 48 48" aria-hidden="true">
                <Otter eating={eating.includes(id)} dark={id % 2 === 0} />
              </svg>
            </motion.button>
            <AnimatePresence>
              {speech?.id === id && (
                <motion.p key={speech.key} className="pond-dialogue" lang="en" role="status"
                  initial={reduceMotion ? false : {opacity: 0, y: 5}} animate={{opacity: 1, y: 0}}
                  exit={{opacity: 0}} transition={{duration: reduceMotion ? 0 : .16}}>{speech.text}</motion.p>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
        <canvas ref={reedsCanvas} className="otter-reeds" aria-hidden="true" />
        <motion.button ref={fishControl} type="button" className="pond-fish-stone" aria-label="Pick up the fish"
          aria-pressed={armed} title="Drag the fish or tap it and choose a spot in the water"
          onPointerDown={event => { event.stopPropagation(); startFishDrag(event); }}
          onClick={event => { event.stopPropagation(); selectFish(event); }}
          whileTap={reduceMotion ? undefined : {scale: .94}}>
          <ControlGlow visible={fishInView} used={discovered.fish} reduced={reduceMotion} delay={.28} />
          <Fish size={25} />
        </motion.button>
        <motion.button ref={tracksControl} type="button" className="pond-tracks" disabled={otters.length >= 8}
          aria-label="Add an otter" title={otters.length >= 8 ? 'The pond is full' : 'Add an otter'}
          onPointerDown={event => event.stopPropagation()}
          onClick={event => { event.stopPropagation(); inviteOtter(); }}
          whileTap={reduceMotion ? undefined : {scale: .94}}>
          <ControlGlow visible={tracksInView} used={discovered.tracks} reduced={reduceMotion} delay={1.92} />
          <Tracks />
        </motion.button>
        {dragging && createPortal(
          <motion.div className="pond-fish-ghost" style={{x: ghostX, y: ghostY}} aria-hidden="true"><Fish size={28} /></motion.div>,
          document.body,
        )}
      </div>
      <figcaption id={instructionsId}>Trace the water · drag the fish or tap it, then the water · tap the paw prints to invite an otter.</figcaption>
    </motion.figure>
  );
}
