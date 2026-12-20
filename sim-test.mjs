// Bot proof: autopilot flies 1,000 rain-seeding sorties through the
// same world physics the browser game uses.
import { simBot, DEPTH } from './game/src/world.js';

const r = simBot(1000);
console.log(
  `SEEDVAULT sim: ${DEPTH.sorties} sorties · ${DEPTH.aircraft} aircraft · ` +
  `${DEPTH.rings} rain rings · ${DEPTH.refits} refits · ${DEPTH.medals} medals · ${DEPTH.valleys} valleys`,
);
console.log(
  `1000 sorties: ring rate ${(r.ringRate * 100).toFixed(1)}%, ` +
  `safe ${(r.safeRate * 100).toFixed(1)}%, avg score ${r.avgScore}`,
);
