import {
  ACESFilmicToneMapping, CapsuleGeometry, Color, DirectionalLight, Group, HemisphereLight,
  Mesh, MeshPhysicalMaterial, PerspectiveCamera, PMREMGenerator, Scene,
  SphereGeometry, TorusGeometry, WebGLRenderer, type BufferGeometry,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { cssColor, reduceMotion } from '../lib/env';
import { onThemeChange } from '../lib/theme';

/**
 * Soft 3D objects floating behind the hero: a glossy sphere, ring, rounded
 * block and capsule in the margins, away from the reading column. The
 * sections below are solid sheets that slide up over them. They drift slowly,
 * tilt a little towards the pointer and move at different speeds as the page
 * scrolls. Colours come from --obj-1..4 in tokens.css and follow the theme.
 *
 * The loop only runs while the hero is on screen, the tab is visible and the
 * game is closed. With
 * reduced motion the scene is drawn once, still, and redrawn only on resize
 * or a theme change.
 */
type Piece = { mesh: Mesh; x: number; y: number; depth: number; spin: [number, number]; bob: number; phase: number };

// x in viewport widths from the centre, y in viewport heights, depth sets size and parallax
const LAYOUT: { geo: () => BufferGeometry; colour: 1 | 2 | 3 | 4; x: number; y: number; depth: number; mobile?: boolean }[] = [
  { geo: () => new SphereGeometry(1, 64, 64), colour: 2, x: 0.42, y: 0.28, depth: 0.82, mobile: true },
  { geo: () => new TorusGeometry(0.85, 0.32, 40, 96), colour: 3, x: -0.44, y: -0.30, depth: 0.85, mobile: true },
  { geo: () => new RoundedBoxGeometry(1.4, 1.4, 1.4, 6, 0.28), colour: 1, x: 0.46, y: -0.38, depth: 0.7 },
  { geo: () => new CapsuleGeometry(0.42, 1.1, 12, 32), colour: 4, x: -0.46, y: 0.30, depth: 0.55 },
];

export function initScene(canvas: HTMLCanvasElement) {
  const narrow = window.innerWidth < 760;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, narrow ? 1.5 : 2));
  renderer.toneMapping = ACESFilmicToneMapping;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  scene.add(new HemisphereLight(0xffffff, 0x444444, 0.6));
  const key = new DirectionalLight(0xffffff, 1.6);
  key.position.set(4, 6, 8);
  scene.add(key);

  const camera = new PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.z = 14;
  const world = new Group();
  scene.add(world);

  const mats = ([1, 2, 3, 4] as const).map(() =>
    new MeshPhysicalMaterial({ roughness: 0.28, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.18 }));
  const paint = () => mats.forEach((m, i) => m.color = new Color(cssColor(`--obj-${i + 1}`)));
  paint();

  const pieces: Piece[] = LAYOUT.filter((l) => !narrow || l.mobile).map((l, i) => {
    const mesh = new Mesh(l.geo(), mats[l.colour - 1]);
    mesh.rotation.set(i * 0.7, i * 1.3, 0);
    world.add(mesh);
    return { mesh, x: l.x, y: l.y, depth: l.depth, spin: [0.08 + (i % 3) * 0.04, 0.06 + (i % 2) * 0.05], bob: 0.18 + (i % 3) * 0.06, phase: i * 1.7 };
  });

  // Viewport size in world units at z = 0, so layout can use viewport fractions.
  let vw = 1, vh = 1;
  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    vh = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    vw = vh * camera.aspect;
    const s = Math.min(1, Math.max(0.55, w / 1440)) * (narrow ? 0.8 : 1);
    pieces.forEach((p) => p.mesh.scale.setScalar(p.depth * s * 1.15));
  }

  let px = 0, py = 0, tx = 0, ty = 0;
  function frame(t: number) {
    const sec = t / 1000;
    const scroll = window.scrollY / window.innerHeight; // in viewport heights
    tx += (px - tx) * 0.04;
    ty += (py - ty) * 0.04;
    pieces.forEach((p) => {
      // on phones the column is the whole screen, so the objects sit half off the edges
      p.mesh.position.x = p.x * vw * (narrow ? 1.12 : 1);
      // objects further down the page come up as you scroll, nearer ones faster
      p.mesh.position.y = (p.y + scroll * (0.55 + p.depth * 0.5)) * vh + Math.sin(sec * 0.6 + p.phase) * p.bob;
      p.mesh.position.z = (p.depth - 0.7) * 3;
      p.mesh.rotation.x += p.spin[0] * 0.016;
      p.mesh.rotation.y += p.spin[1] * 0.016;
    });
    world.rotation.y = tx * 0.12;
    world.rotation.x = ty * 0.08;
    renderer.render(scene, camera);
  }

  const still = () => frame(0);
  let raf = 0, paused = false, onScreen = true;
  const loop = (t: number) => { frame(t); raf = requestAnimationFrame(loop); };
  const start = () => { if (!raf && !paused && onScreen && !reduceMotion && !document.hidden) raf = requestAnimationFrame(loop); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };

  resize();
  window.addEventListener('resize', () => { resize(); if (reduceMotion) still(); }, { passive: true });
  if (reduceMotion) {
    still();
    window.addEventListener('scroll', still, { passive: true });
  } else {
    window.addEventListener('pointermove', (e) => {
      px = e.clientX / window.innerWidth - 0.5;
      py = e.clientY / window.innerHeight - 0.5;
    }, { passive: true });
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
    const hero = document.getElementById('hero');
    if (hero) new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; if (onScreen) start(); else stop(); }).observe(hero);
    start();
  }
  onThemeChange(() => { paint(); if (reduceMotion) still(); });
  canvas.classList.add('on');

  return {
    /** Pause while the full-screen game has the GPU. */
    setRunning(run: boolean) { paused = !run; if (run) start(); else stop(); },
  };
}
