import {motionValue} from 'motion/react';

const TAU = 2 * Math.PI;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const chaseRange = .035;
const maxOtters = 8;
const maxFish = 8;
const maxRipples = 28;
const eatingDuration = 1.55;
const rollDuration = .46;

export function createPond() {
  const scene = {time: 0, width: 1, height: 1, nextId: 0, otters: [], fish: [], ripples: []};
  addOtter(scene, .36, .40, -.8).waypoint = {x: .26, y: .65};
  addOtter(scene, .65, .58, .8).waypoint = {x: .78, y: .33};
  return scene;
}

export function addOtter(scene, x = .87, y = .78, angle = -2.82) {
  if (scene.otters.length >= maxOtters) return null;
  const id = scene.nextId++;
  const otter = {
    id, x, y, angle, born: scene.time, eatUntil: 0, wakeAt: 0,
    vx: .035 * Math.cos(angle), vy: .035 * Math.sin(angle),
    phase: id * 2.39996, pace: .063 + Math.random() * .029,
    waypoint: {x: .59, y: .59}, chooseAt: scene.time + 6 + Math.random() * 4, restUntil: 0,
    diveAt: scene.time + 5.5 + id % 3 * 2.7 + Math.random() * 2.3, dive: null,
    visual: {
      x: motionValue(x * scene.width), y: motionValue(y * scene.height),
      opacity: motionValue(0),
      pose: motionValue({angle: angle * 180 / Math.PI + 90, scale: .92, width: 1, headTurn: 0}),
    },
  };
  scene.otters.push(otter);
  return otter;
}

export function addRipple(scene, x, y, strength, splash = false) {
  if (scene.ripples.length === maxRipples) scene.ripples.shift();
  scene.ripples.push({x, y, strength, splash, born: scene.time});
}

export function addFish(scene, point) {
  if (scene.fish.length === maxFish) scene.fish.shift();
  const fish = {
    id: scene.nextId++,
    x: clamp(point.x, .12, .88),
    y: clamp(point.y, .13, .87),
    landed: null,
  };
  scene.fish.push(fish);
  return fish;
}

function chooseWaypoint(scene, otter) {
  let best = null;
  for (let i = 0; i < 6; i++) {
    const x = .17 + Math.random() * .66, y = .18 + Math.random() * .64;
    const distance = Math.hypot(x - otter.x, y - otter.y);
    let space = .5;
    for (const other of scene.otters) {
      if (other === otter) continue;
      space = Math.min(space, Math.hypot(x - other.x, y - other.y),
        Math.hypot(x - other.waypoint.x, y - other.waypoint.y));
    }
    const score = Math.min(distance, .39) + space * .87;
    if (!best || score > best.score) best = {x, y, score};
  }
  otter.waypoint = best;
  otter.chooseAt = scene.time + 5 + Math.random() * 4;
}

function submersion(scene, otter, feeding, reduced) {
  const time = scene.time;
  if (otter.dive) {
    if (feeding) otter.dive.end = Math.min(otter.dive.end, time + .32);
    const {start, end} = otter.dive;
    if (time < end) {
      const amount = clamp(Math.min((time - start) / .42, (end - time) / .45), 0, 1);
      return amount * amount * (3 - 2 * amount);
    }
    otter.dive = null;
    otter.diveAt = time + 8 + Math.random() * 9;
    addRipple(scene, otter.x, otter.y, .59, true);
  } else if (!reduced && !feeding && !otter.eatUntil && time > otter.diveAt &&
    !scene.otters.some(other => other.dive)) {
    otter.dive = {start: time, end: time + 1.6 + Math.random() * .8};
    chooseWaypoint(scene, otter);
    addRipple(scene, otter.x, otter.y, .53);
  }
  return 0;
}

export function stepPond(scene, dt, reduced, onCatch, onExpire, onEatingEnd) {
  scene.time += dt;
  const {time, width, height, otters, fish} = scene;
  const span = Math.min(width, height);
  for (let i = fish.length - 1; i >= 0; i--) {
    if (fish[i].landed === null || time - fish[i].landed < 18) continue;
    onExpire(fish.splice(i, 1)[0].id);
  }
  const target = fish.findLast(item => item.landed !== null);
  for (const otter of otters) {
    const age = time - otter.born;
    if (otter.eatUntil && otter.eatUntil <= time) {
      otter.eatUntil = 0;
      onEatingEnd(otter.id);
    }
    const eating = otter.eatUntil > time;
    const chase = Boolean(target && fish.includes(target));
    const depth = submersion(scene, otter, chase, reduced);
    if (!chase && time >= otter.restUntil) {
      if (Math.hypot((otter.x - otter.waypoint.x) * width, (otter.y - otter.waypoint.y) * height) < Math.max(17, .056 * span)) {
        otter.restUntil = time + .55 + Math.random() * 1.45;
        chooseWaypoint(scene, otter);
      } else if (time >= otter.chooseAt) chooseWaypoint(scene, otter);
    }
    const goal = chase ? target : otter.waypoint;
    let dx = (goal.x - otter.x) * width, dy = (goal.y - otter.y) * height;
    const distance = Math.hypot(dx, dy);
    let speed = 0;
    if (chase && !eating && depth < .2 && distance < Math.max(15, span * chaseRange)) {
      fish.splice(fish.indexOf(target), 1);
      otter.eatUntil = time + eatingDuration;
      addRipple(scene, target.x, target.y, .5);
      chooseWaypoint(scene, otter);
      onCatch(otter.id, target.id);
    } else if (!eating && (chase || depth > 0 || time >= otter.restUntil)) {
      const spacing = chase ? 31 : 66;
      for (const other of otters) {
        if (other === otter || other.dive) continue;
        const awayX = (otter.x - other.x) * width, awayY = (otter.y - other.y) * height;
        const gap = Math.max(1, Math.hypot(awayX, awayY));
        const push = Math.max(0, spacing - gap) * (chase ? .39 : 1.85) / gap;
        dx += awayX * push;
        dy += awayY * push;
      }
      speed = chase ? Math.min(.38, .135 + distance / span * .27) :
        (otter.pace + depth * .062) * clamp(distance / 51, .38, 1);
    }
    const length = Math.max(1, Math.hypot(dx, dy));
    const blend = 1 - Math.exp(-(chase ? 4.8 : 2.8) * dt);
    otter.vx += (dx / length * speed - otter.vx) * blend;
    otter.vy += (dy / length * speed - otter.vy) * blend;
    otter.x = clamp(otter.x + otter.vx * dt * span / width, .10, .90);
    otter.y = clamp(otter.y + otter.vy * dt * span / height, .10, .90);
    const effort = Math.hypot(otter.vx, otter.vy);
    if (effort > .012) {
      const turn = Math.atan2(otter.vy, otter.vx) - otter.angle;
      otter.angle += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-5.6 * dt));
    }
    if (!reduced && depth < .4 && effort > .078 && time >= otter.wakeAt && age > .5) {
      addRipple(scene, otter.x - Math.cos(otter.angle) * 18 / width,
        otter.y - Math.sin(otter.angle) * 18 / height, .14 + effort * .24);
      otter.wakeAt = time + .54;
    }

    const fade = reduced ? 1 : clamp(age / .95, 0, 1);
    const eased = fade * fade * (3 - 2 * fade);
    const remaining = otter.eatUntil - time;
    const elapsed = eatingDuration - remaining;
    const rollProgress = clamp(Math.min(elapsed, remaining) / rollDuration, 0, 1);
    const roll = reduced || rollProgress === 1 ? 0 : Math.sin(Math.PI * rollProgress);
    // Swap the face pose when the body is edge-on, on both the outward and return roll.
    const faceUp = remaining > 0 && (reduced || rollProgress >= .5);
    otter.visual.x.set(otter.x * width);
    otter.visual.y.set(otter.y * height + depth * 5 + (reduced ? 0 : Math.sin(time * 2.1 + otter.phase) * 1.25));
    otter.visual.opacity.set(eased * (1 - depth * .96));
    otter.visual.pose.set({
      angle: otter.angle * 180 / Math.PI + 90 + (otter.id % 2 ? -16 : 16) * roll,
      scale: .91 + .09 * eased - .16 * depth,
      width: 1 - .62 * roll,
      headTurn: faceUp ? 180 : 0,
    });
  }
}

export function paintWater(canvas, width, height) {
  // A small, deterministic raster gives the water texture without per-frame noise work.
  const ratio = Math.min(1, Math.sqrt(250000 / (width * height)));
  canvas.width = Math.max(1, Math.round(width * ratio));
  canvas.height = Math.max(1, Math.round(height * ratio));
  const w = canvas.width, h = canvas.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const image = ctx.createImageData(w, h);
  const pixels = image.data;
  const corner = .18 * Math.min(w, h);
  const mx = w / 2, my = h / 2;
  let grain = 15683;
  for (let y = 0; y < h; y++) {
    const v = y / h;
    for (let x = 0; x < w; x++) {
      const u = x / w, offset = (y * w + x) * 4;
      grain = (Math.imul(grain, 1664525) + 1013904223) >>> 0;
      const speckle = (grain / 4294967296 - .5) * 48;
      const grainWave = 4 * Math.sin(x * .094 + y * .031 + 2 * Math.sin(y * .08));
      const light = 10 * Math.sin(6 * u + 3 * v) + 7 * Math.cos(11 * u - 4 * v) + grainWave + speckle;
      const shallows = clamp(Math.hypot((u - .5) * 1.44, (v - .5) * 1.56) - .26, 0, 1);
      const bx = Math.abs(x - mx) - (mx - .062 * w - corner);
      const by = Math.abs(y - my) - (my - .085 * h - corner);
      const edge = Math.hypot(Math.max(bx, 0), Math.max(by, 0)) + Math.min(Math.max(bx, by), 0) - corner;
      const feather = clamp(.52 - edge / Math.max(8, .055 * h) + speckle * .004 + .13 * Math.sin(x * .084 + y * .071), 0, 1);
      const alpha = feather * feather * (3 - 2 * feather);
      pixels[offset] = 34 + light + 108 * shallows;
      pixels[offset + 1] = 113 + light + 89 * shallows;
      pixels[offset + 2] = 154 + light + 66 * shallows;
      pixels[offset + 3] = alpha * 255;
    }
  }
  ctx.putImageData(image, 0, 0);
}

export function paintRipples(ctx, scene, reduced) {
  const {width, height, time, ripples} = scene;
  ctx.clearRect(0, 0, width, height);
  const duration = reduced ? .45 : 1.64;
  for (let i = ripples.length - 1; i >= 0; i--) {
    const ripple = ripples[i];
    const age = (time - ripple.born) / duration;
    if (age >= 1) { ripples.splice(i, 1); continue; }
    const x = width * ripple.x, y = height * ripple.y;
    for (let band = 0; band < 2; band++) {
      const progress = age - band * .115;
      if (progress <= 0) continue;
      const radius = 3 + (17 + ripple.strength * 47) * (1 - (1 - progress) ** 1.42);
      const opacity = Math.min(1, progress * 12) * (1 - progress) ** 1.65 *
        Math.min(.53, .11 + ripple.strength * .37) * (band ? .56 : 1);
      ctx.beginPath();
      ctx.ellipse(x, y, radius, radius * .76, .09, 0, TAU);
      ctx.strokeStyle = `rgba(222, 246, 250, ${opacity})`;
      ctx.lineWidth = 1 + .85 * ripple.strength;
      ctx.stroke();
    }
    if (!reduced && ripple.splash && age < .23) {
      const flight = age / .23;
      ctx.fillStyle = `rgba(231, 250, 251, ${(1 - flight) ** 1.5 * .74})`;
      ctx.beginPath();
      for (let drop = 0; drop < 5; drop++) {
        const angle = drop * TAU / 5 + .34, distance = 3 + flight * (9 + drop * .65);
        const dx = x + Math.cos(angle) * distance, dy = y + Math.sin(angle) * distance * .7 - Math.sin(Math.PI * flight) * 8;
        ctx.moveTo(dx + 1.4, dy);
        ctx.ellipse(dx, dy, 1.4 - .45 * flight, 2.15 - .8 * flight, angle, 0, TAU);
      }
      ctx.fill();
    }
  }
}
