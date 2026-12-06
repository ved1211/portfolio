import { reduceMotion } from './env';

/**
 * Flashlight on the blueprint. The hero's line drawing rests at about 6%
 * opacity; the cursor is a torch that raises it where it shines. One pointer
 * listener stores the position; a single requestAnimationFrame writes --mx and
 * --my only when the pointer actually moved, so nothing runs while it is still
 * or while the hero is off-screen. Only the mask position and opacity change.
 *
 * Touch screens, reduced motion and slow devices keep the still version from
 * CSS (the drawing at about 14% with a fixed spotlight behind the headline).
 */
export function initTorch() {
  const hero = document.getElementById('hero');
  const torch = hero?.querySelector<HTMLElement>('.torch');
  if (!hero || !torch) return;

  const nav = navigator as Navigator & { deviceMemory?: number };
  const touch = window.matchMedia('(hover: none)').matches;
  const slow = (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4;
  if (touch || reduceMotion || slow) return;

  torch.classList.add('live');

  let cx = 0, cy = 0, raf = 0, onScreen = true;

  const frame = () => {
    raf = 0;
    const r = hero.getBoundingClientRect();
    torch.style.setProperty('--mx', `${(cx - r.left).toFixed(1)}px`);
    torch.style.setProperty('--my', `${(cy - r.top).toFixed(1)}px`);
  };

  hero.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    cx = e.clientX; cy = e.clientY;
    if (!raf && onScreen) raf = requestAnimationFrame(frame);
  }, { passive: true });
  hero.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') torch.classList.add('lit'); });
  hero.addEventListener('pointerleave', () => torch.classList.remove('lit'));

  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (!onScreen && raf) { cancelAnimationFrame(raf); raf = 0; }
  }).observe(hero);
}
