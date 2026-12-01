import { debounce, reduceMotion } from './env';

/**
 * Stacked sections on the home page: each section scrolls normally until its
 * bottom reaches the bottom of the screen, then holds still while the next one
 * slides up over it, and the held one dims and steps back a little.
 *
 * CSS does the holding (position: sticky under html.stack). This script only
 * works out each section's sticky top (so a tall section shows all of its
 * content before it holds) and writes --cover, 0 to 1, for how far the next
 * section has covered it. Without this script, or with reduced motion, the
 * page scrolls as a plain column.
 */
export function initStack() {
  const main = document.querySelector('main');
  if (!main || reduceMotion) return;
  const sheets = Array.from(main.querySelectorAll<HTMLElement>(':scope > header, :scope > section'));
  if (sheets.length < 2) return;

  const root = document.documentElement;
  root.classList.add('stack');

  const measure = () => {
    const vh = window.innerHeight;
    sheets.forEach((el) => el.style.setProperty('--stick', `${Math.min(0, vh - el.offsetHeight)}px`));
    update();
  };

  const covers = sheets.map(() => -1);
  function update() {
    const vh = window.innerHeight;
    for (let i = 0; i < sheets.length - 1; i++) {
      const top = sheets[i + 1].getBoundingClientRect().top;
      const c = Math.round(Math.min(1, Math.max(0, 1 - top / vh)) * 1000) / 1000;
      if (c === covers[i]) continue;
      covers[i] = c;
      sheets[i].style.setProperty('--cover', String(c));
      sheets[i].classList.toggle('covered', c > 0);
    }
  }

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { update(); ticking = false; });
  }, { passive: true });
  window.addEventListener('resize', debounce(measure, 120));
  new ResizeObserver(debounce(measure, 60)).observe(main);
  measure();

  // A held section sits higher on screen than its place in the page, so the
  // browser's own jump to #section would land short. Measure where the target
  // sits with holding switched off (no paint happens in between), then go there.
  const naturalTop = (el: HTMLElement) => {
    root.classList.add('stack-measure');
    const y = el.getBoundingClientRect().top + window.scrollY;
    root.classList.remove('stack-measure');
    return y;
  };

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as HTMLElement).closest?.<HTMLAnchorElement>('a[href^="#"]');
    if (!a) return;
    const hash = a.getAttribute('href') ?? '';
    const target = hash === '#top' || hash === '#'
      ? null
      : document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!target && hash !== '#top' && hash !== '#') return;
    e.preventDefault();
    const margin = target ? parseFloat(getComputedStyle(target).scrollMarginTop) || 0 : 0;
    const y = target ? naturalTop(target) - margin : 0;
    window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    if (location.hash !== hash) history.pushState(null, '', hash === '#' ? location.pathname : hash);
  });
}
