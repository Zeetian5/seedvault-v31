// SEEDVAULT v3.1 entry: boot the world, stage the cover moment, wire
// keyboard + mouse, and run the animation loop. A ?shot=<name> query
// stages that screenshot moment and draws a single still frame.
import { createWorld } from './world.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const shot = new URLSearchParams(location.search).get('shot');
const world = createWorld();
stageShot(shot || 'cover', world);
const renderer = createRenderer(document.getElementById('c'));

addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  world.keys[key] = true;
  if (key === '1') world.decide(1);
  if (key === '2') world.decide(2);
  if (key === 'f') world.state.flaps = (world.state.flaps + 1) % 4;
  if (key === 'g') world.state.gear = !world.state.gear;
});
addEventListener('keyup', (e) => { world.keys[e.key.toLowerCase()] = false; });
addEventListener('mousemove', (e) => {
  world.state.x = (e.clientX / innerWidth - 0.5) * 1.6;
});

if (shot) {
  renderer.draw(world.state);
} else {
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    world.step(dt);
    renderer.draw(world.state);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
