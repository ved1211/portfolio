import './styles/tokens.css';
import './styles/chrome.css';
import './styles/layout.css';
import './styles/sections.css';
import './styles/motion.css';
import './styles/game.css';
import './styles/evidence.css';
import './styles/intro.css';
import './styles/scrollfx.css';

import { initTheme } from './lib/theme';
import { initNav } from './lib/nav';
import { initScroll, initReveal } from './lib/scroll';
import { initIntro } from './lib/intro';
import { initEvidence } from './lib/evidence';
import { initStack } from './lib/stack';
import { initRoadmap } from './lib/roadmap';
import { initTorch } from './lib/torch';
import { initVoxelUI } from './three/voxel/ui';

initTheme();
document.body.classList.add('loaded');
initNav();
initScroll();
initReveal();
initEvidence();
initRoadmap();
initTorch();
initStack();

// The Blueprint game loads three.js on demand (src/three/voxel/ui.ts), so
// the first page view carries no WebGL at all.
const voxel = initVoxelUI();
initIntro(voxel.open);
