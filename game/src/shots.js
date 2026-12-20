// Staged screenshot states: cover decision moment, ring burst, final approach, valley run.
export function stageShot(name, world) {
  const s = world.state;
  if (name === 'cover') {
    Object.assign(s, { t: 14.2, sortie: 9, stage: 2, score: 18450, combo: 8, heading: 277, speed: 93, alt: 311, vs: -240, bank: 12, fuel: 31, tank: 62, ringsDone: 10, ringDist: 258, rainCells: 7, dryFrontIn: 287, decision: true, callTimer: 11, x: 0, y: 0 });
  } else if (name === 'ring') {
    Object.assign(s, { t: 31.7, sortie: 9, stage: 3, score: 24450, combo: 8, heading: 291, speed: 98, alt: 402, vs: 120, bank: -16, fuel: 27, tank: 44, ringsDone: 11, ringDist: 96, rainCells: 8, dryFrontIn: 214, decision: false, message: 'RING 11 — RAIN CELL BURSTING!', messageT: 2, x: 0.18, y: -0.1 });
  } else if (name === 'landing') {
    Object.assign(s, { t: 52.4, sortie: 10, stage: 3, score: 31200, combo: 6, heading: 270, speed: 82, alt: 187, vs: -410, bank: 4, fuel: 22, tank: 35, ringsDone: 12, ringDist: 0, rainCells: 9, dryFrontIn: 96, decision: false, message: 'FINAL — RWY 27 · GEAR DOWN · 3 GREEN', messageT: 2, x: 0, y: 0.12 });
  } else {
    Object.assign(s, { t: 8.9, sortie: 4, stage: 1, score: 9200, combo: 4, heading: 244, speed: 104, alt: 640, vs: -80, bank: 22, fuel: 58, tank: 81, ringsDone: 5, ringDist: 512, rainCells: 4, dryFrontIn: 402, decision: true, callTimer: 9, x: -0.22, y: -0.18 });
  }
  return s;
}
