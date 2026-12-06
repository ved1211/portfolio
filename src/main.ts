import './styles/tokens.css';
import './styles/chrome.css';
import './styles/layout.css';
import './styles/sections.css';
import './styles/motion.css';
import './styles/game.css';
import './styles/evidence.css';
import './styles/scrollfx.css';

import { initTheme } from './lib/theme';
import { initNav } from './lib/nav';
import { initScroll, initReveal } from './lib/scroll';
import { initEvidence } from './lib/evidence';
import { initStack } from './lib/stack';
import { initRoadmap } from './lib/roadmap';
import { initVoxelUI } from './three/voxel/ui';
import { initShatter } from './lib/shatter';
import { $ } from './lib/env';

initTheme();
initShatter();
document.body.classList.add('loaded');
initNav();
initScroll();
initReveal();
initEvidence();
initRoadmap();
initStack();

initVoxelUI();

// The 3D objects behind the page load after first paint, when the browser is
// idle, so three.js never delays the first view. They pause while the
// full-screen game is open.
const canvas = $<HTMLCanvasElement>('scene');
const later = (fn: () => void) => {
  if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(fn, { timeout: 2000 });
  else setTimeout(fn, 600);
};
if (canvas) {
  const boot = () => later(() => {
    import('./three/scene').then(({ initScene }) => {
      const bg = initScene(canvas);
      const shell = $('bp');
      if (shell) new MutationObserver(() => bg.setRunning(!shell.classList.contains('on')))
        .observe(shell, { attributes: true, attributeFilter: ['class'] });
    }).catch(() => canvas.remove());
  });
  if (document.readyState === 'complete') boot(); else window.addEventListener('load', boot, { once: true });
}
