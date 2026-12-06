import { $ } from './env';

/** Marks the nav link of the section in the middle of the screen. */
function initActive() {
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('.nav-links a[href^="#"]'));
  const byId = new Map(links.map((a) => [a.getAttribute('href')!.slice(1), a]));
  const targets = Array.from(byId.keys()).map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
  if (!targets.length || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => {
        const on = a === byId.get(e.target.id);
        a.classList.toggle('active', on);
        if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  targets.forEach((t) => io.observe(t));
}

export function initNav() {
  initActive();
  const ham = $('ham');
  const mob = $('mob');
  if (!ham || !mob) return;

  const set = (open: boolean) => {
    ham.classList.toggle('open', open);
    mob.classList.toggle('open', open);
    ham.setAttribute('aria-expanded', String(open));
  };

  ham.addEventListener('click', () => set(!mob.classList.contains('open')));
  mob.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).tagName === 'A') set(false);
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
}
