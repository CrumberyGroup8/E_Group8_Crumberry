/**
 * Hero 3D cake — studio.html only.
 *
 * Reuses createCake3D from cake/cake3d.js (zero new deps).
 * - Idle auto-rotation (~one full turn every 40s via cake3d's built-in 0.15°/frame).
 * - Drag pauses idle; resumes 3s after release via enableSpin().
 * - Click (no drag) goes to #cakeStudioSection via the <a> wrapper in the HTML.
 * - Staggered entrance: each DOM group fades up from 40px, 150ms stagger, ease-out.
 * - prefers-reduced-motion: no entrance animation, no auto-spin (cake3d handles this).
 */

import { createCake3D } from './cake/cake3d.js';

const stage = document.getElementById('heroCakeStage');
if (!stage) throw new Error('heroCakeStage not found');

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- Hero cake state ----
   2-tier round 8", vanilla + red-velvet sponge, warm-cream frosting,
   raspberry-jam filling, buttercream finish, berries + piped border.
*/
const HERO_STATE = {
  shape:    'round',
  size:     '8',
  layers:   2,
  sponges:  ['vanilla', 'red-velvet', 'vanilla', 'vanilla'],
  filling:  'raspberry-jam',
  finish:   'buttercream',
  frosting: '#FBEBD6',
  toppings: ['berries', 'piped-border'],
  msg:      '',
  dietary:  [],
  notes:    '',
};

/* ---- Mount ---- */
const cake = createCake3D(stage, { onSelect: () => {}, onExplode: () => {}, wheel: false });
cake.build(HERO_STATE);

/* ---- Spin resume after drag (3 s) ---- */
let spinTimer = null;
let dragMoved = false;

stage.addEventListener('pointerdown', () => {
  clearTimeout(spinTimer);
  dragMoved = false;
  cake.enableSpin(false);
});

stage.addEventListener('pointermove', () => {
  dragMoved = true;
});

const resumeSpin = () => {
  clearTimeout(spinTimer);
  spinTimer = setTimeout(() => cake.enableSpin(!reduceMotion), 3000);
};

stage.addEventListener('pointerup',     resumeSpin);
stage.addEventListener('pointercancel', resumeSpin);

/* Prevent the <a> wrapper from navigating when the user dragged the cake */
const link = stage.closest('a.hero-cake-link');
if (link) {
  link.addEventListener('click', (e) => {
    if (dragMoved) {
      e.preventDefault();
      dragMoved = false;
    }
  });
}

/* ---- Entrance animation ---- */
function runEntrance() {
  if (reduceMotion) return;

  const world = stage.querySelector('.c3d-world');
  if (!world) return;

  const shadow = world.querySelector('.shadow3d');
  const plate  = world.querySelector('.plate');
  const groups = [...world.querySelectorAll('.layer, .fill')];
  const targets = [shadow, plate, ...groups].filter(Boolean);

  // Hide all pieces immediately (no transition yet)
  targets.forEach(el => {
    el.style.transition = 'none';
    el.style.opacity    = '0';
    el.style.transform  = (el.style.transform || '') + ' translateY(40px)';
  });

  // Stagger each piece in
  targets.forEach((el, i) => {
    const isLast    = i === targets.length - 1;
    const easing    = isLast ? 'cubic-bezier(0.34,1.56,0.64,1)' : 'cubic-bezier(0.22,1,0.36,1)';
    const delay     = i * 150;

    setTimeout(() => {
      el.style.transition = `opacity 0.5s ${easing}, transform 0.5s ${easing}`;
      el.style.opacity    = '';
      // Strip the translateY we added, leaving whatever cake3d set
      el.style.transform  = el.style.transform
        .replace(/ ?translateY\(40px\)/g, '')
        .trim() || '';
    }, delay);
  });
}

// Two rAF delays so cake3d's first build() paint has completed
requestAnimationFrame(() => requestAnimationFrame(runEntrance));
