/* The finger on a phone recording. x and y are fractions of the frame, t is seconds in the clip.
   tap:   {t, x, y}                     the dot settles just before t, presses at t, a ring spreads out
   swipe: {t, d, from:[x,y], to:[x,y]}  the dot moves for d seconds and leaves a fading trail */
const clamp = (n) => Math.max(0, Math.min(1, n));
const inOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const out = (k) => 1 - Math.pow(1 - k, 3);
const IN = 0.28, GONE = 0.45; // fade in before the move or press, fade out after

function dot(g, x, y, r, a) {
  g.beginPath(); g.arc(x, y, r, 0, 7);
  g.fillStyle = `rgba(120,122,130,${0.34 * a})`; g.fill();
  g.lineWidth = r * 0.16;
  g.strokeStyle = `rgba(255,255,255,${0.95 * a})`; g.stroke();
  g.beginPath(); g.arc(x, y, r * 1.12, 0, 7);
  g.lineWidth = r * 0.06;
  g.strokeStyle = `rgba(27,28,30,${0.28 * a})`; g.stroke();
}

/* is there anything to paint at this moment? */
export const touching = (marks, now) => marks.some((m) => now >= m.t - IN && now <= m.t + (m.d || 0) + GONE);

export function paintTouches(g, marks, now, w, h) {
  const r = w * 0.052;
  for (const m of marks) {
    const d = m.d || 0;
    if (now < m.t - IN || now > m.t + d + GONE) continue;
    const a = out(clamp((now - (m.t - IN)) / IN)) * (1 - clamp((now - m.t - d) / GONE));
    if (m.to) {
      const at = (t) => { const k = inOut(clamp((t - m.t) / d)); return [(m.from[0] + (m.to[0] - m.from[0]) * k) * w, (m.from[1] + (m.to[1] - m.from[1]) * k) * h]; };
      g.lineCap = 'round';
      for (let i = 16; i > 0; i--) { // the trail: where the finger was a moment ago, thinner the older it is
        const p = at(now - i * 0.022), q = at(now - (i - 1) * 0.022), f = 1 - i / 17;
        g.beginPath(); g.moveTo(...p); g.lineTo(...q);
        g.lineWidth = r * 1.7 * f;
        g.strokeStyle = `rgba(120,122,130,${0.26 * f * a})`; g.stroke();
      }
      dot(g, ...at(now), r, a);
    } else {
      const x = m.x * w, y = m.y * h;
      const press = 1 - 0.18 * Math.sin(Math.PI * clamp((now - m.t + 0.06) / 0.24));
      const spread = clamp((now - m.t) / GONE);
      if (now > m.t) {
        g.beginPath(); g.arc(x, y, r * (1 + 1.5 * out(spread)), 0, 7);
        g.lineWidth = r * 0.14;
        g.strokeStyle = `rgba(120,122,130,${0.6 * (1 - spread)})`; g.stroke();
      }
      dot(g, x, y, r * press * (1.25 - 0.25 * out(clamp((now - (m.t - IN)) / IN))), a);
    }
  }
}
