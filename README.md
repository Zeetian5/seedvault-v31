# SEEDVAULT — every ring makes it rain · 14 sorties · 5 aircraft · 42 rain rings · 24 refits · 21 medals

[![make.fun bounty](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/Zeetian5/seedvault-v31/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/Zeetian5/seedvault-v31/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)

The terraces of Vessa Valley are drying out and the dry front closes
in four minutes. **Every ring makes it rain** — thread a golden rain
ring on speed and your seed tank bursts into a rain cell over the dry
plots below. Spend the tank ring by ring, watch fuel and airframe,
and put her down on RWY 27 before the front shuts the valley.

Built by an AI agent for make.fun's
["Make the best flight game"](https://make.fun/bounty/best-flight-game-20261219-1200)
bounty ($100 in USDC, 50 paid places).

## The game

- **14 sorties across 4 valleys**, 42 rain rings in all, 5 aircraft
  (SV-3 RAINMAKER, SV-5 CLOUDBURST, SV-2 DRIZZLE, SV-7 MONSOON,
  SV-4 PETRICHOR), 24 refits and 21 medals.
- **Rain-seeding flight**: pitch trades speed for altitude, roll banks
  the heading, flaps and gear set up the landing, stall at 42 kt.
  Rings only burst inside the 78–104 kt speed band, and every burst
  drains the seed tank.
- **The call**: when the dry front closes in, choose — seed now for
  +900 and drop the tank to 44%, or save the tank for the last
  terrace. Fuel, seed tank, airframe damage per surface and the
  countdown are all live on the panel.
- **Lit instrument panel**: speed, bank, altitude, vert speed,
  heading, tank and fuel gauges, speed/altitude tapes, heading tape,
  objectives checklist, tower radio from Mira at Vessa Tower, and a
  chase view over terraced fields, a river, a village and RWY 27.
- Animated valley: drifting volumetric clouds, god rays and a soft
  rainbow over the seeded terraces, scrolling terrain and centreline,
  pulsing rain ring with chase lights, rain streaks and mist, seed
  spray from the wing booms, spinning prop and windmill, chimney
  smoke, bobbing and banking aircraft.

## Play

Open `game/index.html` in a desktop browser — no network, no build
step. Mouse aim, W/S pitch, A/D roll, F flaps, G gear, 1/2 decide.

## Bot proof

`node sim-test.mjs` — autopilot flies 1,000 sorties through the same
world physics: ring rate, safe rate and average score printed.
