import { reduceMotion } from './env';

/**
 * Opening reveal: a solid panel with the role label and name, a short yellow
 * rule drawing in under the name, then the panel splits into vertical strips
 * that lift away one after another (about 1.3 s in all). Once per browser
 * session, skipped by any click or key, and never with reduced motion.
 *
 * An inline script in index.html adds html.opener before first paint so the
 * page doesn't flash first; CSS lifts that cover on its own after 2.5 s in
 * case this script never runs.
 */
export function initOpener() {
  const root = document.documentElement;
  if (!root.classList.contains('opener')) return;
  if (reduceMotion) { root.classList.remove('opener'); return; }

  const strips = window.innerWidth < 760 ? 3 : 5;
  const wrap = document.createElement('div');
  wrap.id = 'opener';
  wrap.setAttribute('aria-hidden', 'true');
  wrap.style.setProperty('--strips', String(strips));
  for (let i = 0; i < strips; i++) {
    const s = document.createElement('i');
    s.className = 'op-strip';
    s.style.setProperty('--i', String(i));
    wrap.append(s);
  }
  const card = document.createElement('div');
  card.className = 'op-card';
  card.innerHTML =
    '<p class="op-kicker">Product Management · Program Delivery · Growth Marketing</p>' +
    '<p class="op-name">Ved Gawade</p><i class="op-rule"></i>';
  wrap.append(card);
  document.body.append(wrap);
  root.classList.remove('opener'); // the strips cover the page from here

  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    wrap.remove();
    try { sessionStorage.setItem('vg-opener', '1'); } catch { /* private mode */ }
    window.removeEventListener('pointerdown', skip);
    window.removeEventListener('keydown', skip);
  };
  const skip = () => { wrap.classList.add('gone'); window.setTimeout(finish, 200); };
  window.addEventListener('pointerdown', skip, { once: true });
  window.addEventListener('keydown', skip, { once: true });

  requestAnimationFrame(() => requestAnimationFrame(() => {
    wrap.classList.add('in');                                  // name rises, rule draws
    window.setTimeout(() => wrap.classList.add('out'), 700);   // strips lift away
    window.setTimeout(finish, 1500);
  }));
}
