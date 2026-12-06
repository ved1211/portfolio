import { reduceMotion } from './env';

/**
 * Opening animation: the page starts behind a pane of glass with the name on
 * it; it cracks from a point near the centre and the shards fall away (about
 * 1.3 s). Once per browser session, skipped by any click or key, and never
 * with reduced motion.
 *
 * An inline script in index.html adds html.shatter before first paint so the
 * page doesn't flash first; CSS lifts that cover on its own after 2.5 s in
 * case this script never runs.
 */
export function initShatter() {
  const root = document.documentElement;
  if (!root.classList.contains('shatter')) return;
  if (reduceMotion) { root.classList.remove('shatter'); return; }

  const W = window.innerWidth, H = window.innerHeight;
  const cx = W * 0.5 + (Math.random() - 0.5) * W * 0.1;
  const cy = H * 0.46 + (Math.random() - 0.5) * H * 0.08;
  const far = Math.hypot(W, H);
  const rings = [0, far * 0.09, far * 0.24, far * 0.45, far * 1.1];
  const n = window.innerWidth < 760 ? 9 : 13;
  const jitter = () => (Math.random() - 0.5) * 0.35;
  const angles = Array.from({ length: n }, (_, i) => ((i + 0.5 + jitter()) / n) * Math.PI * 2);
  // each ring's points get their own small wobble so the cracks look natural
  const pts = rings.map((r) => angles.map((a) => {
    const rr = r * (1 + jitter() * 0.5);
    return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr] as [number, number];
  }));

  const wrap = document.createElement('div');
  wrap.id = 'shatter';
  wrap.setAttribute('aria-hidden', 'true');
  const label = document.createElement('p');
  label.className = 'sh-name';
  label.textContent = 'Ved Gawade';
  const lines = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  lines.setAttribute('class', 'sh-cracks');
  lines.setAttribute('viewBox', `0 0 ${W} ${H}`);
  let d = '';

  for (let k = 0; k < rings.length - 1; k++) {
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const poly = k === 0
        ? [pts[0][0], pts[1][i], pts[1][j]]
        : [pts[k][i], pts[k + 1][i], pts[k + 1][j], pts[k][j]];
      const shard = document.createElement('i');
      shard.className = 'sh-shard';
      shard.style.clipPath = `polygon(${poly.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})`;
      // fall away from the impact point, outer shards a little later
      const mx = poly.reduce((s, p) => s + p[0], 0) / poly.length - cx;
      const my = poly.reduce((s, p) => s + p[1], 0) / poly.length - cy;
      const len = Math.hypot(mx, my) || 1;
      const push = 60 + Math.random() * 120;
      shard.style.setProperty('--tx', `${((mx / len) * push).toFixed(0)}px`);
      shard.style.setProperty('--ty', `${((my / len) * push + 220 + Math.random() * 260).toFixed(0)}px`);
      shard.style.setProperty('--rot', `${((Math.random() - 0.5) * 50).toFixed(0)}deg`);
      shard.style.setProperty('--delay', `${(k * 55 + Math.random() * 60).toFixed(0)}ms`);
      wrap.append(shard);
      if (k > 0) d += `M${pts[k][i][0]} ${pts[k][i][1]}L${pts[k + 1][i][0]} ${pts[k + 1][i][1]}`;
      d += `M${pts[k + 1][i][0]} ${pts[k + 1][i][1]}L${pts[k + 1][j][0]} ${pts[k + 1][j][1]}`;
    }
  }
  for (let i = 0; i < n; i++) d += `M${cx} ${cy}L${pts[1][i][0]} ${pts[1][i][1]}`;
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', d);
  path.setAttribute('pathLength', '1');
  lines.append(path);
  wrap.append(label, lines);
  document.body.append(wrap);
  root.classList.remove('shatter'); // the shards cover the page from here

  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    wrap.remove();
    try { sessionStorage.setItem('vg-shatter', '1'); } catch { /* private mode */ }
    window.removeEventListener('pointerdown', skip);
    window.removeEventListener('keydown', skip);
  };
  const skip = () => { wrap.classList.add('gone'); window.setTimeout(finish, 180); };
  window.addEventListener('pointerdown', skip, { once: true });
  window.addEventListener('keydown', skip, { once: true });

  requestAnimationFrame(() => {
    wrap.classList.add('crack');                                   // cracks draw in
    window.setTimeout(() => wrap.classList.add('fall'), 380);      // shards drop
    window.setTimeout(finish, 1500);
  });
}
