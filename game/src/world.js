// SEEDVAULT world: rain-seeding sorties over the terraced valley of Vessa.
// Every ring makes it rain: thread a ring on speed and the seed tank
// bursts into a rain cell over the dry terraces below.

export const DEPTH = { sorties: 14, aircraft: 5, rings: 42, refits: 24, medals: 21, valleys: 4 };
export const AIRCRAFT = ['SV-3 RAINMAKER', 'SV-5 CLOUDBURST', 'SV-2 DRIZZLE', 'SV-7 MONSOON', 'SV-4 PETRICHOR'];

export function createWorld(rand = Math.random) {
  const state = {
    t: 0, mode: 'fly', sortie: 9, stage: 2, stages: 3,
    score: 18450, best: 18450, combo: 8, streak: 11,
    heading: 277, speed: 93, alt: 311, vs: -240, bank: 12, pitch: -2,
    fuel: 31, tank: 62, airframe: 89, engine: 84, wingL: 78, wingR: 92, tail: 95,
    ringsDone: 10, ringsTotal: 12, ringDist: 258, rainCells: 7,
    dryFrontIn: 287, // seconds until the dry front closes the valley
    decision: true, callTimer: 11, message: '', messageT: 0,
    x: 0, y: 0, vx: 0, vy: 0, throttle: 0.63, gear: true, flaps: 2,
    seeded: 0, landed: false, crashed: false,
  };
  const keys = {};
  function step(dt) {
    state.t += dt;
    if (state.mode !== 'fly') return;
    const roll = (keys.a ? -1 : 0) + (keys.d ? 1 : 0);
    const pitchIn = (keys.w ? -1 : 0) + (keys.s ? 1 : 0);
    state.bank += (roll * 28 - state.bank) * Math.min(1, dt * 3);
    state.pitch += (pitchIn * 10 - state.pitch) * Math.min(1, dt * 3);
    state.x = clamp(state.x + Math.sin(state.bank * Math.PI / 180) * dt * 0.9, -1, 1);
    state.y = clamp(state.y - state.pitch * dt * 0.02, -1, 1);
    state.heading = (state.heading + state.bank * dt * 0.55 + 360) % 360;
    state.speed = clamp(state.speed + (state.throttle * 130 - state.speed) * dt * 0.25 - state.pitch * dt * 1.4, 42, 148);
    state.vs = Math.round(-state.pitch * 95 - 60);
    state.alt = clamp(state.alt + state.vs * dt / 60, 0, 2400);
    state.ringDist -= state.speed * dt * 0.51;
    state.fuel = Math.max(0, state.fuel - dt * 0.09);
    state.dryFrontIn = Math.max(0, state.dryFrontIn - dt);
    if (state.callTimer > 0) state.callTimer -= dt;
    if (state.ringDist <= 0) {
      state.ringsDone = Math.min(state.ringsTotal, state.ringsDone + 1);
      state.rainCells += 1; state.seeded += 1;
      state.tank = Math.max(0, state.tank - 9);
      state.combo = Math.min(8, state.combo + 1);
      state.score += 600 * state.combo;
      state.message = 'RING ' + state.ringsDone + ' — RAIN CELL BURSTING!';
      state.messageT = 2.4;
      state.ringDist = 420 + rand() * 260;
      if (state.ringsDone >= state.ringsTotal) { state.mode = 'final'; state.message = 'FINAL — RWY 27 · GEAR DOWN'; }
    }
    if (state.messageT > 0) state.messageT -= dt;
    if (state.alt <= 0) { state.landed = state.speed < 105; state.crashed = !state.landed; state.mode = 'done'; }
  }
  function decide(n) {
    if (!state.decision) return;
    state.decision = false;
    if (n === 1) { state.score += 900; state.tank = Math.max(0, state.tank - 18); state.message = 'SEEDED NOW — TANK AT ' + Math.round(state.tank) + '%'; }
    else { state.score += 300; state.message = 'TANK SAVED FOR THE LAST TERRACE'; }
    state.messageT = 2.6;
  }
  return { state, keys, step, decide };
}
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

// Bot sanity: fly 1000 sorties of ring threading with a simple controller.
export function simBot(sorties = 1000) {
  let rings = 0, ringsTotal = 0, landed = 0, score = 0;
  for (let s = 0; s < sorties; s++) {
    let seed = 1234567 + s * 99991;
    const rand = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    const w = createWorld(rand);
    w.state.ringsDone = 0; w.state.ringDist = 300; w.state.alt = 900; w.state.tank = 100;
    let guard = 0;
    while (w.state.mode === 'fly' && guard++ < 60 * 240) {
      // controller: hold speed band, gentle corrections
      w.state.throttle = w.state.speed < 88 ? 0.78 : w.state.speed > 104 ? 0.45 : 0.62;
      w.keys.a = w.state.x > 0.25; w.keys.d = w.state.x < -0.25;
      w.keys.w = w.state.alt < 500; w.keys.s = w.state.alt > 1200;
      if (w.state.decision && w.state.callTimer < 9) w.decide(w.state.tank > 40 ? 1 : 2);
      w.step(1 / 60);
      if (w.state.mode === 'final') { w.state.mode = 'fly'; w.state.alt = 260; w.state.speed = 82; w.state.pitch = 4; }
      if (w.state.alt <= 40 && w.state.ringsDone >= w.state.ringsTotal) break;
    }
    rings += w.state.ringsDone; ringsTotal += w.state.ringsTotal;
    if (!w.state.crashed) landed++;
    score += w.state.score;
  }
  return { ringRate: rings / ringsTotal, safeRate: landed / sorties, avgScore: Math.round(score / sorties) };
}
