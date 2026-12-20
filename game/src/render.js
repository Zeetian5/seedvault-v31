// SEEDVAULT renderer: pseudo-3D chase view over a terraced valley.
// Big aircraft foreground, runway + gold rain ring centre ahead,
// cream paper panels, tapes, gauges — leader-shaped, own identity.
// Polish pass: layered shaded terrain, dense village, detailed aircraft,
// runway furniture, and a HUD with no overlapping/clipped text.
const W = 1280, H = 800;
const INK = '#1d2733', CREAM = '#fdf6e3', GOLD = '#f5a623', TEAL = '#0e7c86', RED = '#d64533', GREEN = '#3d9970';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  function draw(s) {
    ctx.clearRect(0, 0, W, H);
    scene(s);
    hud(s);
  }
  return { draw };

  // deterministic hash for scatter detail (stable between frames)
  function rnd(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  // ---------- scene ----------
  function scene(s) {
    const t = s.t, horizon = 438;
    // dawn sky, warm at the horizon
    const sky = ctx.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, '#2e7fc4'); sky.addColorStop(0.34, '#6fc3d9');
    sky.addColorStop(0.62, '#bfe3b0'); sky.addColorStop(0.82, '#f9dc8e');
    sky.addColorStop(0.94, '#ffb877'); sky.addColorStop(1, '#ff9e66');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, horizon);
    // sun + layered glow + haze band
    const sunX = 912, sunY = 296;
    const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 300);
    glow.addColorStop(0, 'rgba(255,240,190,0.98)'); glow.addColorStop(0.22, 'rgba(255,216,130,0.6)');
    glow.addColorStop(0.6, 'rgba(255,190,110,0.22)'); glow.addColorStop(1, 'rgba(255,190,110,0)');
    ctx.fillStyle = glow; ctx.fillRect(sunX - 320, sunY - 320, 640, 640);
    ctx.fillStyle = '#fff6cf'; circle(sunX, sunY, 46);
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; circle(sunX - 13, sunY - 13, 33);
    // god rays fanning from the sun
    ctx.fillStyle = 'rgba(255,226,160,0.20)';
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.62 + i * 0.11) + Math.sin(t * 0.4) * 0.01;
      ctx.beginPath(); ctx.moveTo(sunX, sunY);
      ctx.lineTo(sunX + Math.cos(a - 0.028) * 760, sunY + Math.sin(a - 0.028) * 760);
      ctx.lineTo(sunX + Math.cos(a + 0.028) * 760, sunY + Math.sin(a + 0.028) * 760);
      ctx.closePath(); ctx.fill();
    }
    const haze = ctx.createLinearGradient(0, horizon - 90, 0, horizon + 30);
    haze.addColorStop(0, 'rgba(255,230,190,0)'); haze.addColorStop(1, 'rgba(255,230,190,0.45)');
    ctx.fillStyle = haze; ctx.fillRect(0, horizon - 90, W, 120);
    clouds(t);
    birds(t);
    distantPlane(t);
    mountains(horizon, t);
    rainbow(horizon);
    ground(s, horizon);
    village(s, horizon);
    runway(s, horizon);
    ring(s);
    rainCell(s);
    aircraftShadow(s);
    aircraft(s);
    // soft vignette to seat the scene
    const vg = ctx.createRadialGradient(640, 400, 420, 640, 400, 900);
    vg.addColorStop(0, 'rgba(20,40,50,0)'); vg.addColorStop(1, 'rgba(20,40,50,0.24)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    // warm dawn grade over the whole scene
    const grade = ctx.createLinearGradient(0, 0, W, H);
    grade.addColorStop(0, 'rgba(255,180,90,0.07)'); grade.addColorStop(0.6, 'rgba(255,180,90,0)');
    grade.addColorStop(1, 'rgba(30,90,80,0.08)');
    ctx.fillStyle = grade; ctx.fillRect(0, 0, W, H);
  }
  function clouds(t) {
    const cs = [[170, 118, 1.15], [520, 82, 0.8], [806, 148, 1.3], [1128, 94, 0.95], [352, 198, 0.66], [1030, 232, 0.72], [660, 168, 0.55]];
    for (const [cx, cy, k] of cs) {
      const x = ((cx + t * 9 * k) % (W + 380)) - 190;
      // shaded underside first, then lit tops
      ctx.fillStyle = 'rgba(255,196,160,0.75)';
      blob(x + 10 * k, cy + 15 * k, 58 * k, 13 * k);
      ctx.fillStyle = 'rgba(168,196,214,0.85)';
      blob(x, cy + 13 * k, 66 * k, 17 * k); blob(x + 48 * k, cy + 16 * k, 48 * k, 13 * k); blob(x - 50 * k, cy + 17 * k, 44 * k, 12 * k);
      ctx.fillStyle = 'rgba(255,255,255,0.96)';
      blob(x, cy, 62 * k, 21 * k); blob(x + 44 * k, cy + 5 * k, 47 * k, 16 * k); blob(x - 46 * k, cy + 7 * k, 43 * k, 15 * k);
      blob(x + 6 * k, cy - 13 * k, 38 * k, 16 * k);
      ctx.fillStyle = 'rgba(255,240,214,0.9)';
      blob(x + 18 * k, cy - 8 * k, 34 * k, 11 * k);
    }
  }
  function birds(t) {
    ctx.strokeStyle = 'rgba(40,60,70,0.75)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const x = ((i * 173 + t * 26) % (W + 120)) - 60;
      const y = 150 + (i % 3) * 34 + Math.sin(t * 2 + i * 2.1) * 5;
      const flap = Math.sin(t * 7 + i * 1.7) * 5, w = 11 + (i % 3) * 3;
      ctx.beginPath();
      ctx.moveTo(x - w, y - flap); ctx.quadraticCurveTo(x - w / 2, y + 3, x, y);
      ctx.quadraticCurveTo(x + w / 2, y + 3, x + w, y - flap);
      ctx.stroke();
    }
    ctx.lineCap = 'butt';
  }
  function distantPlane(t) {
    const x = ((t * 17) % (W + 300)) - 150, y = 206 + Math.sin(t * 0.7) * 6;
    ctx.fillStyle = 'rgba(50,80,95,0.8)';
    ctx.beginPath(); ctx.ellipse(x, y, 17, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    tri(x - 3, y, x - 13, y - 9, x + 2, y - 1);
    tri(x - 15, y - 1, x - 21, y - 8, x - 12, y + 1);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(x - 20, y + 2); ctx.lineTo(x - 96, y + 7); ctx.stroke();
  }
  function mountains(horizon, t) {
    ridge(horizon, 208, '#8fb8c9', '#6f9db2', 7, 30, 3);
    // atmospheric haze between ridges
    ctx.fillStyle = 'rgba(220,238,240,0.35)'; ctx.fillRect(0, horizon - 150, W, 90);
    ridge(horizon, 150, '#6f9d7e', '#527c60', 9, 40, 17);
    ridge(horizon, 96, '#4c7a54', '#37593e', 6, 34, 29);
    // snow caps with shaded side on the far ridge
    for (let i = 0; i < 7; i++) {
      const x = 90 + i * 185, y = horizon - 208 + ((i * 53) % 30);
      ctx.fillStyle = 'rgba(255,255,255,0.95)'; tri(x - 20, y + 24, x, y, x + 20, y + 24);
      ctx.fillStyle = 'rgba(170,200,220,0.9)'; tri(x, y, x + 20, y + 24, x + 4, y + 24);
    }
    // windmills on the near ridge, blades turning
    for (const [x, y, k] of [[196, horizon - 108, 1], [1086, horizon - 96, 0.85], [1188, horizon - 118, 0.7]]) {
      ctx.strokeStyle = '#e8f0f2'; ctx.lineWidth = 3.4 * k;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 34 * k); ctx.stroke();
      ctx.lineWidth = 2.6 * k;
      for (let b = 0; b < 3; b++) {
        const a = t * 1.6 + b * Math.PI * 2 / 3;
        ctx.beginPath(); ctx.moveTo(x, y - 34 * k);
        ctx.lineTo(x + Math.cos(a) * 21 * k, y - 34 * k + Math.sin(a) * 21 * k); ctx.stroke();
      }
      ctx.fillStyle = '#ffffff'; circle(x, y - 34 * k, 3.4 * k);
    }
  }
  function rainbow(horizon) {
    // seeded-rain payoff: soft rainbow arcing over the left valley
    const cols = ['rgba(255,90,80,0.38)', 'rgba(255,170,60,0.38)', 'rgba(255,230,90,0.38)',
      'rgba(110,220,130,0.36)', 'rgba(90,180,255,0.36)', 'rgba(170,130,255,0.34)'];
    cols.forEach((c, i) => {
      ctx.strokeStyle = c; ctx.lineWidth = 13;
      ctx.beginPath(); ctx.arc(360, horizon + 130, 330 - i * 14, Math.PI * 1.08, Math.PI * 1.72); ctx.stroke();
    });
  }
  function ridge(horizon, height, lit, shade, peaks, jitter, seed) {
    const pts = [];
    for (let i = 0; i <= peaks; i++) {
      const x = (W / peaks) * i;
      const y = horizon - height + rnd(seed + i * 3) * jitter + (i % 2 ? height * 0.24 : 0);
      pts.push([x, y]);
    }
    // lit faces (left of each peak) and shaded faces (right), gradient wash
    const grad = ctx.createLinearGradient(0, horizon - height, 0, horizon);
    grad.addColorStop(0, lit); grad.addColorStop(1, shade);
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.moveTo(0, horizon);
    for (const [x, y] of pts) ctx.lineTo(x, y);
    ctx.lineTo(W, horizon); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(20,45,40,0.22)';
    for (let i = 0; i < peaks; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const midX = (x0 + x1) / 2, midY = Math.max(y0, y1) + height * 0.16;
      ctx.beginPath(); ctx.moveTo(midX, midY); ctx.lineTo(x1, y1); ctx.lineTo(x1, horizon); ctx.lineTo(midX, horizon); ctx.closePath(); ctx.fill();
    }
    // forest texture: short dark strokes down the slopes
    ctx.strokeStyle = 'rgba(18,48,36,0.35)'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 90; i++) {
      const fx = rnd(seed * 31 + i * 7) * W;
      const fy = horizon - height * (0.12 + rnd(seed * 17 + i * 3) * 0.55);
      ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + 3, fy + 7 + rnd(i) * 8); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (const [x, y] of pts) ctx.lineTo(x, y);
    ctx.stroke();
  }
  function ground(s, horizon) {
    const vx = 640;
    const g = ctx.createLinearGradient(0, horizon, 0, H);
    g.addColorStop(0, '#93d174'); g.addColorStop(0.5, '#5da653'); g.addColorStop(1, '#3a753c');
    ctx.fillStyle = g; ctx.fillRect(0, horizon, W, H - horizon);
    // patchwork plots: converging columns x scrolling bands, varied per cell
    const cols = ['#9fd95e', '#6fbf45', '#c4e88a', '#f0d96a', '#57a83e', '#8ad65e', '#b5dd8e', '#7cc94e', '#e8b84b', '#a4d95e'];
    const bands = 7;
    for (let i = -7; i < 7; i++) {
      for (let j = 0; j < bands; j++) {
        const p0 = j / bands, p1 = (j + 1) / bands;
        const y0 = horizon + Math.pow(p0, 1.65) * (H - horizon);
        const y1 = horizon + Math.pow(p1, 1.65) * (H - horizon);
        const spread0 = 30 + Math.pow(p0, 1.4) * 240, spread1 = 30 + Math.pow(p1, 1.4) * 240;
        ctx.fillStyle = cols[Math.floor(rnd(i * 31 + j * 7 + 5) * cols.length)];
        ctx.beginPath();
        ctx.moveTo(vx + i * spread0, y0); ctx.lineTo(vx + (i + 1) * spread0, y0);
        ctx.lineTo(vx + (i + 1) * spread1, y1); ctx.lineTo(vx + i * spread1, y1);
        ctx.closePath(); ctx.fill();
        // crop rows inside some plots
        if (rnd(i * 13 + j * 19) > 0.45 && j > 1) {
          ctx.strokeStyle = 'rgba(46,100,46,0.35)'; ctx.lineWidth = 1.6;
          for (let r = 1; r < 4; r++) {
            const f = r / 4;
            ctx.beginPath();
            ctx.moveTo(vx + (i + f) * spread0, y0); ctx.lineTo(vx + (i + f) * spread1, y1);
            ctx.stroke();
          }
        }
      }
    }
    // hedgerows along column seams
    ctx.strokeStyle = 'rgba(34,84,40,0.55)'; ctx.lineWidth = 3;
    for (let i = -7; i <= 7; i++) {
      ctx.beginPath(); ctx.moveTo(vx + i * 30, horizon); ctx.lineTo(vx + i * 270, H); ctx.stroke();
    }
    // stepped terrace shelves on both hillsides, lit tops + shaded risers
    for (const side of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        const p = 0.16 + i * 0.14, y = horizon + Math.pow(p, 1.55) * (H - horizon);
        const inner = vx + side * (120 + p * 300), outer = vx + side * (560 + p * 240);
        const hgt = 7 + p * 22;
        ctx.fillStyle = i % 2 ? 'rgba(126,196,84,0.85)' : 'rgba(168,220,110,0.85)';
        ctx.beginPath();
        ctx.moveTo(inner, y); ctx.quadraticCurveTo((inner + outer) / 2, y - hgt * 0.7, outer, y - hgt * 0.3);
        ctx.lineTo(outer, y + hgt * 0.35); ctx.quadraticCurveTo((inner + outer) / 2, y + hgt * 0.5, inner, y + hgt * 0.45);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255,248,205,0.75)'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(inner, y);
        ctx.quadraticCurveTo((inner + outer) / 2, y - hgt * 0.7, outer, y - hgt * 0.3); ctx.stroke();
        ctx.strokeStyle = 'rgba(38,92,44,0.5)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(inner, y + hgt * 0.45);
        ctx.quadraticCurveTo((inner + outer) / 2, y + hgt * 0.5, outer, y + hgt * 0.35); ctx.stroke();
      }
    }
    // terrace contour bands scrolling toward viewer (left hillside feel)
    ctx.strokeStyle = 'rgba(255,255,230,0.4)'; ctx.lineWidth = 3;
    for (let i = 0; i < 9; i++) {
      const p = ((i / 9) + (s.t * 0.045) % (1 / 9));
      const y = horizon + Math.pow(p, 1.7) * (H - horizon);
      ctx.beginPath(); ctx.moveTo(0, y); ctx.quadraticCurveTo(W / 2, y - 14 - p * 30, W, y); ctx.stroke();
    }
    // dirt roads converging + curved valley road with dashes
    ctx.strokeStyle = '#e2d2a8'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(838, horizon); ctx.quadraticCurveTo(990, 600, 1196, H); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2.4; ctx.setLineDash([14, 16]);
    ctx.beginPath(); ctx.moveTo(838, horizon); ctx.quadraticCurveTo(990, 600, 1196, H); ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = '#d9c9a3'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(520, horizon); ctx.quadraticCurveTo(430, 610, 300, H); ctx.stroke();
    river(s, horizon);
    // hay bales scattered in the fields
    for (let i = 0; i < 10; i++) {
      const p = 0.35 + rnd(i * 7 + 2) * 0.6;
      const y = horizon + Math.pow(p, 1.6) * (H - horizon);
      const x = vx + (rnd(i * 11 + 4) - 0.5) * 2 * (180 + p * 480);
      if (Math.abs(x - vx) < 170 * p + 60) continue;
      const r = 4 + p * 11;
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; blob(x + 3, y + r * 0.7, r, r * 0.35);
      ctx.fillStyle = '#e8c96a'; circle(x, y, r);
      ctx.strokeStyle = '#c9a83f'; ctx.lineWidth = 1.8; circleStroke(x, y, r * 0.62); circleStroke(x, y, r * 0.3);
    }
    texture(s, horizon);
  }
  function texture(s, horizon) {
    // photographic grain: crop speckle, tree clusters, cloud shadows.
    // Deterministic hash scatter, scaled by depth, kept off the runway.
    for (let i = 0; i < 1500; i++) {
      const p = Math.pow(rnd(i * 3 + 101), 0.72);
      const y = horizon + 4 + p * (H - horizon - 8);
      const x = rnd(i * 7 + 203) * W;
      if (Math.abs(x - 640) < 34 + p * 150) continue; // runway corridor
      const r = 0.8 + p * 3.2;
      ctx.fillStyle = rnd(i + 7) > 0.5 ? 'rgba(24,74,32,0.36)' : 'rgba(214,240,170,0.38)';
      blob(x, y, r, r * 0.55);
    }
    for (let i = 0; i < 210; i++) { // dark tree-cluster canopies
      const p = 0.12 + Math.pow(rnd(i * 11 + 307), 0.8) * 0.85;
      const y = horizon + p * (H - horizon - 30);
      const side = i % 2 ? 1 : -1;
      const x = 640 + side * (150 + rnd(i * 13 + 401) * 470) * (0.35 + p * 0.75);
      if (x < 8 || x > W - 8) continue;
      const r = 3 + p * 13;
      ctx.fillStyle = 'rgba(20,64,34,0.5)'; blob(x, y, r, r * 0.62);
      ctx.fillStyle = 'rgba(86,168,92,0.55)'; blob(x - r * 0.3, y - r * 0.28, r * 0.55, r * 0.36);
    }
    for (const [cx, cy, rx] of [[250, 560, 210], [1030, 610, 260], [700, 500, 150]]) {
      const sh = ctx.createRadialGradient(cx, cy, 10, cx, cy, rx);
      sh.addColorStop(0, 'rgba(24,58,44,0.20)'); sh.addColorStop(1, 'rgba(24,58,44,0)');
      ctx.fillStyle = sh; blob(cx, cy, rx, rx * 0.3);
    }
    // warm sun wash from upper right, seats foreground into scene
    const wash = ctx.createLinearGradient(W, 0, 0, H);
    wash.addColorStop(0, 'rgba(255,196,110,0.16)'); wash.addColorStop(0.55, 'rgba(255,196,110,0)');
    ctx.fillStyle = wash; ctx.fillRect(0, horizon, W, H - horizon);
  }
  function river(s, horizon) {
    // sandy banks, gradient water, sparkle, stone bridge
    ctx.fillStyle = '#e6d9ae';
    ctx.beginPath(); ctx.moveTo(424, horizon); ctx.lineTo(494, horizon); ctx.lineTo(262, H); ctx.lineTo(-70, H); ctx.closePath(); ctx.fill();
    const wg = ctx.createLinearGradient(430, horizon, 120, H);
    wg.addColorStop(0, '#6fc3d9'); wg.addColorStop(0.5, '#3fa7c4'); wg.addColorStop(1, '#2b84a8');
    ctx.fillStyle = wg;
    ctx.beginPath(); ctx.moveTo(434, horizon); ctx.lineTo(486, horizon); ctx.lineTo(238, H); ctx.lineTo(-36, H); ctx.closePath(); ctx.fill();
    // sun reflection streaks + moving sparkle
    ctx.strokeStyle = 'rgba(255,240,200,0.75)'; ctx.lineWidth = 3;
    for (let i = 0; i < 14; i++) {
      const p = ((i / 14) + (s.t * 0.07) % (1 / 14));
      const y = horizon + Math.pow(p, 1.6) * (H - horizon), x = 460 - p * 330 + Math.sin(i * 7) * 18;
      ctx.beginPath(); ctx.moveTo(x - 9 - p * 30, y); ctx.lineTo(x + 9 + p * 30, y); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
    for (let i = 0; i < 10; i++) {
      const p = ((i / 10) + (s.t * 0.11) % (1 / 10));
      const y = horizon + Math.pow(p, 1.6) * (H - horizon), x = 452 - p * 320 + Math.cos(i * 9) * 26;
      ctx.beginPath(); ctx.moveTo(x - 5 - p * 16, y); ctx.lineTo(x + 5 + p * 16, y); ctx.stroke();
    }
    // arched stone bridge crossing the river
    const bx = 356, by = 566;
    ctx.strokeStyle = '#b8a888'; ctx.lineWidth = 13;
    ctx.beginPath(); ctx.arc(bx, by + 26, 74, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
    ctx.strokeStyle = '#8f7f63'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(bx, by + 26, 82, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
    ctx.fillStyle = '#a08c6c';
    for (let i = -2; i <= 2; i++) ctx.fillRect(bx + i * 30 - 3, by - 38 - Math.abs(i) * -4, 6, 26);
  }
  function village(s, horizon) {
    // denser village + trees both sides, scaled by depth, scrolling
    for (let i = 0; i < 68; i++) {
      const p = ((i / 68) + (s.t * 0.03) % (1 / 68));
      const depth = Math.pow(p, 1.8), y = horizon + depth * (H - horizon - 46);
      const side = i % 2 ? 1 : -1;
      const x = 640 + side * (168 + depth * 540) + Math.sin(i * 31) * 52;
      const k = 0.22 + depth * 1.65;
      if (x < -30 || x > W + 30) continue;
      if (i === 9) church(x, y, k);
      else if (i % 3 === 0) tree(x, y, k, i);
      else house(x, y, k, i, s.t);
    }
  }
  function house(x, y, k, i, t) {
    const w = 36 * k, h = 25 * k;
    ctx.fillStyle = 'rgba(0,0,0,0.16)'; blob(x + 4 * k, y + 2, w * 0.62, 5 * k);
    ctx.fillStyle = ['#fff4dc', '#ffe3c2', '#f7e8ff', '#e3f2fd', '#fff8e6'][i % 5];
    ctx.fillRect(x - w / 2, y - h, w, h);
    ctx.fillStyle = 'rgba(0,0,0,0.1)'; ctx.fillRect(x + w * 0.18, y - h, w * 0.32, h);
    // roof with lit/shaded slopes + ridge
    ctx.fillStyle = ['#c0392b', '#a0522d', '#7d4a2d', '#b3543f', '#8e44ad'][i % 5];
    tri(x - w / 2 - 5 * k, y - h, x, y - h - 16 * k, x + w / 2 + 5 * k, y - h);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    tri(x, y - h - 16 * k, x + w / 2 + 5 * k, y - h, x, y - h);
    // chimney + drifting smoke
    if (i % 2 === 0 && k > 0.5) {
      ctx.fillStyle = '#9a8a7a'; ctx.fillRect(x + w * 0.22, y - h - 15 * k, 6 * k, 11 * k);
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      for (let j = 0; j < 3; j++) {
        const sp = ((t * 0.24 + j / 3 + i * 0.07) % 1);
        blob(x + w * 0.22 + 3 * k + sp * 16 * k, y - h - 18 * k - sp * 26 * k, (3 + sp * 7) * k, (2.4 + sp * 5) * k);
      }
    }
    // door + lit windows
    ctx.fillStyle = '#6b4a2a'; ctx.fillRect(x - 4 * k, y - 13 * k, 8 * k, 13 * k);
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(x - w * 0.36, y - h + 6 * k, 8 * k, 8 * k);
    ctx.fillRect(x + w * 0.2, y - h + 6 * k, 8 * k, 8 * k);
    ctx.strokeStyle = 'rgba(107,74,42,0.7)'; ctx.lineWidth = Math.max(1, 1.4 * k);
    ctx.strokeRect(x - w * 0.36, y - h + 6 * k, 8 * k, 8 * k);
    ctx.strokeRect(x + w * 0.2, y - h + 6 * k, 8 * k, 8 * k);
  }
  function church(x, y, k) {
    const w = 40 * k, h = 34 * k;
    ctx.fillStyle = 'rgba(0,0,0,0.16)'; blob(x + 4 * k, y + 2, w * 0.7, 5 * k);
    ctx.fillStyle = '#fdf8ec'; ctx.fillRect(x - w / 2, y - h, w, h);
    ctx.fillStyle = '#5d6d7e'; tri(x - w / 2 - 5 * k, y - h, x, y - h - 18 * k, x + w / 2 + 5 * k, y - h);
    // tower + spire + cross
    ctx.fillStyle = '#f4ecd8'; ctx.fillRect(x - 9 * k, y - h - 44 * k, 18 * k, 46 * k);
    ctx.fillStyle = '#44586a'; tri(x - 12 * k, y - h - 44 * k, x, y - h - 72 * k, x + 12 * k, y - h - 44 * k);
    ctx.strokeStyle = '#f5a623'; ctx.lineWidth = 2.4 * k;
    ctx.beginPath(); ctx.moveTo(x, y - h - 84 * k); ctx.lineTo(x, y - h - 70 * k);
    ctx.moveTo(x - 5 * k, y - h - 79 * k); ctx.lineTo(x + 5 * k, y - h - 79 * k); ctx.stroke();
    ctx.fillStyle = '#ffe9a8'; roundRect(x - 5 * k, y - h - 34 * k, 10 * k, 16 * k, 5 * k); ctx.fill();
    ctx.fillStyle = '#6b4a2a'; roundRect(x - 6 * k, y - 18 * k, 12 * k, 18 * k, 6 * k); ctx.fill();
  }
  function tree(x, y, k, i) {
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; blob(x + 5 * k, y + 2, 15 * k, 4.5 * k);
    ctx.fillStyle = '#6b4a2a'; ctx.fillRect(x - 2.5 * k, y - 13 * k, 5 * k, 13 * k);
    if (i % 2 === 0) {
      // pine, three shaded tiers
      const tiers = [[15, -10, -40], [11.5, -25, -52], [8, -38, -62]];
      for (const [half, base, top] of tiers) {
        ctx.fillStyle = '#2e7d46'; tri(x - half * k, y + base * k, x, y + top * k, x + half * k, y + base * k);
        ctx.fillStyle = 'rgba(0,0,0,0.2)'; tri(x, y + top * k, x + half * k, y + base * k, x, y + base * k);
        ctx.fillStyle = 'rgba(140,220,150,0.5)'; tri(x - half * k, y + base * k, x, y + top * k, x - half * 0.3 * k, y + base * k);
      }
    } else {
      // round canopy with light/shade blobs
      ctx.fillStyle = '#2f8a4c'; blob(x, y - 30 * k, 19 * k, 17 * k);
      ctx.fillStyle = '#3aa35c'; blob(x - 11 * k, y - 22 * k, 13 * k, 11 * k); blob(x + 11 * k, y - 24 * k, 12 * k, 10 * k);
      ctx.fillStyle = '#57bd74'; blob(x - 6 * k, y - 38 * k, 11 * k, 9 * k);
      ctx.fillStyle = 'rgba(0,0,0,0.16)'; blob(x + 9 * k, y - 18 * k, 12 * k, 8 * k);
    }
  }
  function runway(s, horizon) {
    const cx = 640 + s.x * -30;
    // grass shoulder + asphalt trapezoid with gradient
    ctx.fillStyle = '#4c8a48';
    ctx.beginPath(); ctx.moveTo(cx - 40, horizon + 4); ctx.lineTo(cx + 40, horizon + 4); ctx.lineTo(cx + 196, 714); ctx.lineTo(cx - 196, 714); ctx.closePath(); ctx.fill();
    const ag = ctx.createLinearGradient(0, horizon, 0, 712);
    ag.addColorStop(0, '#565e68'); ag.addColorStop(1, '#31373f');
    ctx.fillStyle = ag;
    ctx.beginPath(); ctx.moveTo(cx - 30, horizon + 6); ctx.lineTo(cx + 30, horizon + 6); ctx.lineTo(cx + 172, 712); ctx.lineTo(cx - 172, 712); ctx.closePath(); ctx.fill();
    // tire marks converging
    ctx.strokeStyle = 'rgba(12,14,16,0.5)';
    for (const off of [-0.34, -0.16, 0.16, 0.34]) {
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(cx + off * 44, horizon + 40); ctx.lineTo(cx + off * 250, 712); ctx.stroke();
    }
    // edge lines
    ctx.strokeStyle = '#f8f4e0'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx - 30, horizon + 6); ctx.lineTo(cx - 172, 712); ctx.moveTo(cx + 30, horizon + 6); ctx.lineTo(cx + 172, 712); ctx.stroke();
    // approach lights converging toward threshold
    for (let i = 0; i < 6; i++) {
      const p = i / 6, y = horizon + 2 + p * 66, spread = 8 + p * 30;
      const on = Math.sin(s.t * 6 - i * 1.1) > -0.2;
      ctx.fillStyle = on ? '#fff6cf' : 'rgba(255,246,207,0.35)';
      circle(cx, y, 2.2 + p * 2.6);
      circle(cx - spread, y, 1.8 + p * 2); circle(cx + spread, y, 1.8 + p * 2);
    }
    // edge lights both sides, glowing
    for (let i = 0; i < 9; i++) {
      const p = i / 8, y = horizon + 18 + Math.pow(p, 1.55) * 660;
      const half = 30 + Math.pow(p, 1.55) * 128, r = 2.4 + p * 4.6;
      for (const side of [-1, 1]) {
        ctx.fillStyle = 'rgba(255,220,130,0.4)'; circle(cx + side * half, y, r * 2.1);
        ctx.fillStyle = '#ffe9a8'; circle(cx + side * half, y, r);
      }
    }
    // threshold bars, touchdown marks, centreline dashes scrolling
    ctx.fillStyle = '#ffffff';
    for (let i = -3; i <= 3; i++) if (i !== 0) ctx.fillRect(cx + i * 36 - 10, 668, 20, 34);
    ctx.fillRect(cx - 74, 612, 26, 10); ctx.fillRect(cx + 48, 612, 26, 10);
    ctx.fillRect(cx - 62, 578, 22, 8); ctx.fillRect(cx + 40, 578, 22, 8);
    for (let i = 0; i < 7; i++) {
      const p = ((i / 7) + (s.t * 0.09) % (1 / 7));
      const y = horizon + 16 + Math.pow(p, 1.7) * 600, wdt = 3 + p * 13, len = 6 + p * 42;
      ctx.fillRect(cx - wdt / 2, y, wdt, len);
    }
    // big runway numbers in perspective
    ctx.save(); ctx.translate(cx, 626); ctx.scale(1, 0.58);
    ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.font = 'bold 54px Arial'; ctx.textAlign = 'center';
    ctx.fillText('27', 0, 18); ctx.restore();
    // PAPI lights with glow + label
    const papi = ['#ffffff', '#ffffff', '#ff5040', '#ff5040'];
    papi.forEach((c, i) => {
      ctx.fillStyle = c === '#ffffff' ? 'rgba(255,255,255,0.4)' : 'rgba(255,80,64,0.4)';
      circle(cx + 192 + i * 19, 646, 12);
      ctx.fillStyle = c; circle(cx + 192 + i * 19, 646, 6.5);
    });
    // (no PAPI text label: it collided with the depth strip)
  }
  function ring(s) {
    const cx = 640 + s.x * -46, cy = 392 + s.y * 26;
    const pulse = 1 + Math.sin(s.t * 3.2) * 0.035, r = 124 * pulse;
    // mist pool under the ring
    ctx.fillStyle = 'rgba(220,242,252,0.5)'; blob(cx, cy + r * 0.92, r * 0.95, 17);
    ctx.fillStyle = 'rgba(220,242,252,0.35)'; blob(cx - 30, cy + r * 0.8, r * 0.6, 13);
    ctx.strokeStyle = 'rgba(245,166,35,0.34)'; ctx.lineWidth = 48; circleStroke(cx, cy, r);
    ctx.strokeStyle = 'rgba(255,214,110,0.55)'; ctx.lineWidth = 22; circleStroke(cx, cy, r + 13);
    ctx.strokeStyle = GOLD; ctx.lineWidth = 15; circleStroke(cx, cy, r);
    ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 5; circleStroke(cx, cy, r - 10);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2.6; circleStroke(cx, cy, r + 4);
    // chase lights around the ring
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + s.t * 0.7;
      const on = Math.sin(s.t * 7 - i * 1.4) > 0;
      ctx.fillStyle = on ? '#fff3c4' : 'rgba(255,243,196,0.35)';
      circle(cx + Math.cos(a) * r, cy + Math.sin(a) * r, on ? 5 : 3.4);
    }
    // rain streaks inside ring, denser
    ctx.strokeStyle = 'rgba(120,200,255,0.92)'; ctx.lineWidth = 3;
    for (let i = 0; i < 58; i++) {
      const a = (i / 58) * Math.PI * 2, rr = r * (0.14 + ((i * 37) % 72) / 92);
      const x = cx + Math.cos(a) * rr, y0 = cy + Math.sin(a) * rr * 0.78 + ((s.t * 210 + i * 23) % 52) - 26;
      ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x - 4, y0 + 18); ctx.stroke();
    }
    label(cx, cy - r - 26, s.ringsDone >= s.ringsTotal ? 'ALL 12 RINGS THREADED · FINAL RWY 27' : 'RAIN RING ' + (s.ringsDone + 1) + '/' + s.ringsTotal + ' · ' + Math.max(0, Math.round(s.ringDist)) + ' M', '#7a4a00');
  }
  function rainCell(s) {
    // seeded rain shaft left of runway: dark cloud, translucent shaft, streaks, mist
    ctx.fillStyle = 'rgba(120,190,235,0.20)';
    ctx.beginPath(); ctx.moveTo(268, 452); ctx.lineTo(492, 452); ctx.lineTo(540, 690); ctx.lineTo(214, 690); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(140,210,255,0.7)'; ctx.lineWidth = 2.5;
    for (let i = 0; i < 52; i++) {
      const x = 238 + ((i * 53) % 290), y = 462 + ((s.t * 280 + i * 41) % 218);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 21); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(82,112,138,0.92)';
    blob(372, 438, 118, 22); blob(306, 428, 68, 18); blob(442, 430, 72, 19);
    blob(372, 422, 84, 20);
    ctx.fillStyle = 'rgba(190,214,230,0.95)';
    blob(366, 420, 96, 17); blob(438, 416, 56, 13);
    ctx.fillStyle = 'rgba(215,240,252,0.55)'; blob(380, 684, 168, 20);
  }
  function aircraftShadow(s) {
    const cx = 640 + s.x * 60 + 26, cy = 700 + s.y * 10;
    ctx.fillStyle = 'rgba(18,42,30,0.34)';
    blob(cx, cy, 238, 20);
    blob(cx, cy - 4, 60, 26);
    ctx.fillStyle = 'rgba(18,42,30,0.22)';
    blob(cx - 190, cy + 6, 90, 12); blob(cx + 190, cy + 6, 90, 12);
  }
  function aircraft(s) {
    const bob = Math.sin(s.t * 2.1) * 5, cx = 640 + s.x * 60, cy = 564 + bob + s.y * 18;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(s.bank * Math.PI / 180 * 0.55); ctx.scale(1.26, 1.26);
    // seed spray mist cones + particles from wing booms
    for (const side of [-1, 1]) {
      const cone = ctx.createLinearGradient(side * 70, 0, side * 320, 80);
      cone.addColorStop(0, 'rgba(205,242,255,0.5)'); cone.addColorStop(1, 'rgba(205,242,255,0)');
      ctx.fillStyle = cone;
      ctx.beginPath(); ctx.moveTo(side * 66, 2); ctx.lineTo(side * 322, 46); ctx.lineTo(side * 322, 96); ctx.lineTo(side * 66, 20); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = 'rgba(215,246,255,0.65)';
    for (let i = 0; i < 30; i++) {
      const side = i % 2 ? 1 : -1, p = ((s.t * 0.9 + i * 0.13) % 1);
      circle(side * (84 + p * 226), -2 + p * 82 + Math.sin(i * 5) * 6, 2.6 + p * 9);
    }
    // exhaust puffs
    ctx.fillStyle = 'rgba(235,240,242,0.5)';
    for (let i = 0; i < 5; i++) {
      const p = ((s.t * 1.4 + i / 5) % 1);
      blob(30 + p * 44, -58 + p * 30, 5 + p * 11, 4 + p * 7);
    }
    wing(-1); wing(1);
    // landing gear legs + wheels under fuselage
    ctx.strokeStyle = '#46545f'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-20, 44); ctx.lineTo(-30, 84); ctx.moveTo(20, 44); ctx.lineTo(30, 84); ctx.stroke();
    ctx.fillStyle = '#22282e'; blob(-32, 90, 11, 13); blob(32, 90, 11, 13);
    ctx.fillStyle = '#8fa5b2'; circle(-32, 90, 4.5); circle(32, 90, 4.5);
    // fuselage rear-quarter with cylindrical shading
    const fus = ctx.createLinearGradient(-48, 0, 48, 0);
    fus.addColorStop(0, '#c8d8e0'); fus.addColorStop(0.28, '#eef5f8'); fus.addColorStop(0.52, '#ffffff');
    fus.addColorStop(0.78, '#d7e4ea'); fus.addColorStop(1, '#a9bfca');
    ctx.fillStyle = fus;
    ctx.beginPath(); ctx.moveTo(-35, 58); ctx.quadraticCurveTo(-42, -38, -16, -106); ctx.lineTo(16, -106);
    ctx.quadraticCurveTo(42, -38, 35, 58); ctx.quadraticCurveTo(0, 78, -35, 58); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(29,39,51,0.4)'; ctx.lineWidth = 2; ctx.stroke();
    // warm dawn rim light down the sun side + cool bounce on the shade side
    ctx.strokeStyle = 'rgba(255,190,110,0.95)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(15, -104); ctx.quadraticCurveTo(41, -38, 34, 54); ctx.stroke();
    ctx.strokeStyle = 'rgba(150,210,235,0.55)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-15, -104); ctx.quadraticCurveTo(-41, -38, -34, 54); ctx.stroke();
    ctx.lineCap = 'butt';
    // dorsal antenna + wire to the fin
    ctx.strokeStyle = '#33424e'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(0, -44); ctx.lineTo(0, -58); ctx.stroke();
    ctx.strokeStyle = 'rgba(51,66,78,0.55)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(0, -57); ctx.lineTo(1, -14); ctx.stroke();
    // belly shading + panel lines + rivet rows
    ctx.fillStyle = 'rgba(70,100,118,0.20)';
    ctx.beginPath(); ctx.moveTo(-35, 58); ctx.quadraticCurveTo(0, 78, 35, 58); ctx.quadraticCurveTo(28, 30, 0, 34); ctx.quadraticCurveTo(-28, 30, -35, 58); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,115,130,0.45)'; ctx.lineWidth = 1.6;
    for (const yy of [-64, -38, 14, 38]) {
      ctx.beginPath(); ctx.moveTo(-36 + Math.abs(yy) * 0.06, yy); ctx.quadraticCurveTo(0, yy + 7, 36 - Math.abs(yy) * 0.06, yy); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(90,115,130,0.6)';
    for (let i = 0; i < 9; i++) { circle(-30 + i * 7.5, 20, 1.3); circle(-30 + i * 7.5, -60, 1.3); }
    // cheatline + passenger windows with frames/highlights
    const cheat = ctx.createLinearGradient(-34, 0, 34, 0);
    cheat.addColorStop(0, '#0a5f68'); cheat.addColorStop(0.5, TEAL); cheat.addColorStop(1, '#0a5f68');
    ctx.fillStyle = cheat; ctx.fillRect(-34, -8, 68, 15);
    ctx.fillStyle = GOLD; ctx.fillRect(-34, 7, 68, 3);
    for (let i = 0; i < 5; i++) {
      const wx = -28 + i * 14.5;
      ctx.fillStyle = '#17384a'; roundRect(wx, -30, 10.5, 14, 4); ctx.fill();
      ctx.fillStyle = 'rgba(180,230,250,0.85)'; roundRect(wx + 1.6, -28.4, 4.4, 6, 2); ctx.fill();
    }
    // canopy glass with gradient, frame, highlight
    const glass = ctx.createLinearGradient(-18, -108, 18, -52);
    glass.addColorStop(0, '#cdeefb'); glass.addColorStop(0.55, '#7fc6de'); glass.addColorStop(1, '#3f86a8');
    ctx.fillStyle = glass;
    ctx.beginPath(); ctx.ellipse(0, -82, 18, 27, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(23,56,74,0.65)'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -109); ctx.lineTo(0, -56); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.ellipse(-7, -94, 5.5, 13, -0.4, 0, Math.PI * 2); ctx.fill();
    // engine cowling + prop blur disc + blades + spinner
    ctx.fillStyle = '#d64533';
    ctx.beginPath(); ctx.ellipse(0, -112, 17, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(60,74,84,0.20)';
    ctx.beginPath(); ctx.ellipse(0, -120, 72, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(40,50,60,0.5)'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.ellipse(0, -120, 72, 15, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(30,40,48,0.75)'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    const pa = s.t * 34;
    ctx.beginPath();
    ctx.moveTo(Math.cos(pa) * -66, -120 + Math.sin(pa) * -13);
    ctx.lineTo(Math.cos(pa) * 66, -120 + Math.sin(pa) * 13);
    ctx.stroke(); ctx.lineCap = 'butt';
    ctx.fillStyle = RED; circle(0, -120, 9.5);
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; circle(-3, -124, 3.4);
    // tail fin with gradient, droplet logo, rudder line
    const fin = ctx.createLinearGradient(-8, 0, 10, 0);
    fin.addColorStop(0, '#e85a44'); fin.addColorStop(1, '#b53424');
    ctx.fillStyle = fin;
    ctx.beginPath(); ctx.moveTo(-8, 46); ctx.lineTo(-1, -18); ctx.lineTo(10, 46); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,20,10,0.5)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(4, -6); ctx.lineTo(8, 44); ctx.stroke();
    ctx.fillStyle = '#bfe9f7';
    ctx.beginPath(); ctx.moveTo(1, 6); ctx.quadraticCurveTo(9, 20, 1, 27); ctx.quadraticCurveTo(-7, 20, 1, 6); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 13px Arial'; ctx.textAlign = 'center';
    ctx.fillText('SV', 1, 42);
    // horizontal stabilisers with shading + red tips
    for (const side of [-1, 1]) {
      const sg = ctx.createLinearGradient(0, 48, 0, 94);
      sg.addColorStop(0, '#ffffff'); sg.addColorStop(1, '#b9ccd6');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(side * 15, 50); ctx.lineTo(side * 122, 76); ctx.lineTo(side * 112, 92); ctx.lineTo(side * 13, 65);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(29,39,51,0.3)'; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.fillStyle = RED;
      ctx.beginPath(); ctx.moveTo(side * 104, 72); ctx.lineTo(side * 122, 76); ctx.lineTo(side * 112, 92); ctx.lineTo(side * 96, 88); ctx.closePath(); ctx.fill();
    }
    // nav lights + strobe
    const blink = Math.sin(s.t * 5) > 0;
    if (blink) {
      ctx.fillStyle = 'rgba(255,64,64,0.4)'; circle(-330, -36, 13);
      ctx.fillStyle = 'rgba(64,255,128,0.4)'; circle(330, -36, 13);
      ctx.fillStyle = '#ff4040'; circle(-330, -36, 6);
      ctx.fillStyle = '#40ff80'; circle(330, -36, 6);
    }
    if (Math.sin(s.t * 9) > 0.92) { ctx.fillStyle = 'rgba(255,255,255,0.9)'; circle(0, 62, 7); }
    ctx.restore();
    function wing(side) {
      const grad = ctx.createLinearGradient(0, -48, 0, 26);
      grad.addColorStop(0, '#ffffff'); grad.addColorStop(0.45, '#dfeaf0'); grad.addColorStop(0.8, '#9fb9c8'); grad.addColorStop(1, '#7e9cae');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(side * 22, -36); ctx.lineTo(side * 326, -48); ctx.lineTo(side * 336, -28); ctx.lineTo(side * 28, 18);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(29,39,51,0.45)'; ctx.lineWidth = 2.2; ctx.stroke();
      // root shadow where wing meets fuselage + warm sun edge
      const root = ctx.createLinearGradient(side * 22, 0, side * 150, 0);
      root.addColorStop(0, 'rgba(40,70,88,0.38)'); root.addColorStop(1, 'rgba(40,70,88,0)');
      ctx.fillStyle = root;
      ctx.beginPath(); ctx.moveTo(side * 22, -36); ctx.lineTo(side * 150, -42); ctx.lineTo(side * 150, -6); ctx.lineTo(side * 28, 18); ctx.closePath(); ctx.fill();
      // leading-edge highlight + aileron/flap separation lines
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(side * 26, -35); ctx.lineTo(side * 324, -47); ctx.stroke();
      ctx.strokeStyle = 'rgba(90,115,130,0.5)'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(side * 40, 2); ctx.lineTo(side * 330, -32); ctx.stroke();
      for (let i = 1; i < 6; i++) {
        ctx.beginPath();
        ctx.moveTo(side * (24 + i * 52), -38 - i * 1.8);
        ctx.lineTo(side * (30 + i * 52), 14 - i * 7.4);
        ctx.stroke();
      }
      // teal tip with gold band + winglet
      ctx.fillStyle = TEAL;
      ctx.beginPath(); ctx.moveTo(side * 292, -46); ctx.lineTo(side * 326, -48); ctx.lineTo(side * 336, -28); ctx.lineTo(side * 296, -24); ctx.closePath(); ctx.fill();
      ctx.fillStyle = GOLD; ctx.fillRect(side > 0 ? 288 : -296, -46, 8, 22);
      ctx.fillStyle = '#0a5f68';
      ctx.beginPath(); ctx.moveTo(side * 326, -48); ctx.lineTo(side * 340, -66); ctx.lineTo(side * 336, -28); ctx.closePath(); ctx.fill();
      // spray boom + nozzles under wing
      ctx.strokeStyle = '#5a6b76'; ctx.lineWidth = 4.4;
      ctx.beginPath(); ctx.moveTo(side * 56, 10); ctx.lineTo(side * 308, -16); ctx.stroke();
      ctx.fillStyle = '#3d4c56';
      for (let i = 0; i < 7; i++) {
        const bx = side * (84 + i * 36), by = 7 - i * 3.6;
        ctx.fillRect(bx - 2.4, by, 4.8, 8);
      }
      // flap-track fairings
      ctx.fillStyle = '#c9d9e2';
      for (let i = 0; i < 3; i++) blob(side * (110 + i * 72), 2 - i * 8, 13, 5);
      // dawn sun-wash across the wing top + registration + droplet mark
      const washW = ctx.createLinearGradient(side * 30, -44, side * 330, -10);
      washW.addColorStop(0, 'rgba(255,205,130,0)');
      washW.addColorStop(1, side > 0 ? 'rgba(255,205,130,0.42)' : 'rgba(255,205,130,0.14)');
      ctx.fillStyle = washW;
      ctx.beginPath();
      ctx.moveTo(side * 22, -36); ctx.lineTo(side * 326, -48); ctx.lineTo(side * 336, -28); ctx.lineTo(side * 28, 18);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(90,190,235,0.9)';
      const dx = side * 222, dy = -34;
      ctx.beginPath(); ctx.moveTo(dx, dy - 11); ctx.quadraticCurveTo(dx + 8, dy + 2, dx, dy + 8);
      ctx.quadraticCurveTo(dx - 8, dy + 2, dx, dy - 11); ctx.fill();
    }
  }

  // ---------- HUD ----------
  function hud(s) {
    topBar(s); headingTape(s); checklist(s); rightPanel(s); decision(s); radio(s);
    label(462 + s.x * -46, 486 + s.y * 26, 'RWY 27 · VESSA FIELD', '#123c2e');
    tape(276, 'SPEED', Math.round(s.speed), 'KT ON BAND', 20);
    tape(920, 'ALTITUDE', Math.round(s.alt), 'FT · VS ' + s.vs, 100);
    banner(s); gauges(s); depthStrip(s);
    if (s.messageT > 0 && s.message) {
      ctx.font = 'bold 24px Arial';
      const w = Math.min(620, ctx.measureText(s.message).width + 56);
      ctx.fillStyle = 'rgba(18,60,46,0.94)'; roundRect(640 - w / 2, 166, w, 46, 10); ctx.fill();
      ctx.strokeStyle = 'rgba(255,233,168,0.7)'; ctx.lineWidth = 2; roundRect(640 - w / 2, 166, w, 46, 10); ctx.stroke();
      ctx.fillStyle = '#ffe9a8'; ctx.textAlign = 'center';
      ctx.fillText(s.message, 640, 197);
    }
  }
  function topBar(s) {
    ctx.fillStyle = INK; ctx.fillRect(0, 0, W, 64);
    ctx.fillStyle = '#ffd34d'; ctx.font = 'bold 33px Arial'; ctx.textAlign = 'left';
    ctx.fillText('SEEDVAULT', 16, 38);
    ctx.fillStyle = '#cfe8d8'; ctx.font = 'bold 12.5px Arial';
    ctx.fillText('EVERY RING MAKES IT RAIN', 18, 57);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 15px Arial';
    ctx.fillText('SORTIE ' + s.sortie + '/14', 262, 27);
    ctx.fillStyle = '#9fd8e8'; ctx.font = '12.5px Arial';
    ctx.fillText('STAGE ' + s.stage + '/' + s.stages + ' · TERRACES', 262, 48);
    // dry front countdown
    ctx.fillStyle = '#3a2a12'; roundRect(452, 6, 300, 52, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(245,166,35,0.6)'; ctx.lineWidth = 1.6; roundRect(452, 6, 300, 52, 8); ctx.stroke();
    ctx.fillStyle = '#ffb84d'; ctx.font = 'bold 13px Arial'; ctx.textAlign = 'left';
    ctx.fillText('DRY FRONT CLOSES IN', 468, 26);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 12px Arial';
    ctx.fillText('seed every terrace first', 468, 46);
    ctx.fillStyle = '#ff7847'; ctx.font = 'bold 47px Arial'; ctx.textAlign = 'right';
    ctx.fillText(fmtTime(s.dryFrontIn), 740, 50);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 14px Arial'; ctx.textAlign = 'left';
    ctx.fillText('RAIN CELLS ' + s.rainCells + '/9', 772, 27);
    ctx.fillStyle = '#9fd8e8'; ctx.font = '12.5px Arial';
    ctx.fillText('SCORE ' + s.score.toLocaleString('en-US') + ' · BEST ' + s.best.toLocaleString('en-US'), 772, 48);
    chip(1086, 12, 'CHASE VIEW', GOLD, INK); chip(1086, 39, 'VESSA VALLEY', '#23404d', '#cfe8d8');
  }
  function headingTape(s) {
    ctx.fillStyle = 'rgba(29,39,51,0.9)'; roundRect(440, 72, 400, 34, 8); ctx.fill();
    ctx.fillStyle = '#cfe8d8'; ctx.font = 'bold 15px Arial'; ctx.textAlign = 'center';
    for (let d = -60; d <= 60; d += 15) {
      const hdg = ((Math.round(s.heading) + d) % 360 + 360) % 360;
      const label = hdg % 90 === 0 ? 'NESW'[hdg / 90] : String(Math.round(hdg / 10) % 36).padStart(2, '0');
      ctx.fillText(label, 640 + d * 3.1, 94);
    }
    ctx.fillStyle = GOLD; roundRect(598, 104, 84, 34, 6); ctx.fill();
    ctx.fillStyle = INK; ctx.font = 'bold 24px Arial';
    ctx.fillText(Math.round(s.heading) + '°', 640, 129);
    ctx.fillStyle = 'rgba(29,39,51,0.85)'; roundRect(604, 140, 72, 18, 5); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 11px Arial'; ctx.fillText('HEADING', 640, 153);
    // multiplier chips, clear of the right panel
    const chips = [['STEADY x1', 1], ['SMOOTH x2', 2], ['IN THE RAIN x4', 4], ['RAINMAKER x8', 8]]
      .map(([txt, v]) => [txt, s.combo >= v && (v === 8 || s.combo < v * 2) ? 1 : 0]);
    let chipX = 846;
    for (const [txt, on] of chips) chipX += chip(chipX, 78, txt, on ? GOLD : 'rgba(29,39,51,0.88)', on ? INK : '#cfe8d8') + 8;
  }
  function checklist(s) {
    panel(14, 118, 264, 268);
    ctx.fillStyle = RED; ctx.font = 'bold 15px Arial'; ctx.textAlign = 'left';
    ctx.fillText('STAGE ' + s.stage + '/' + s.stages + ' · GOALS ' + (s.ringsDone >= s.ringsTotal ? 4 : 3) + '/6', 28, 144);
    ctx.fillStyle = INK; ctx.font = 'bold 21px Arial'; ctx.fillText('THE LAST TERRACE', 28, 170);
    const rows = [
      [true, 'Seed the north terraces', 'done'], [true, 'Burst rain cells', s.rainCells + '/9'],
      [true, 'Thread rings on speed', s.ringsDone + '/' + s.ringsTotal],
      s.ringsDone >= s.ringsTotal
        ? [true, 'All rings threaded', s.ringsTotal + '/' + s.ringsTotal]
        : [false, 'Ring ' + (s.ringsDone + 1) + ' — dry plot', Math.max(0, Math.round(s.ringDist)) + ' m'],
      [false, 'Hold speed band 78–104', Math.round(s.speed) + ' kt'],
      [false, 'Land RWY 27 in time', fmtTime(s.dryFrontIn)],
    ];
    rows.forEach(([done, txt, val], i) => {
      const y = 198 + i * 27;
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(28, y - 13, 15, 15);
      if (done) { ctx.fillStyle = GREEN; ctx.font = 'bold 15px Arial'; ctx.fillText('✓', 29, y); }
      ctx.fillStyle = INK; ctx.font = '13.5px Arial'; ctx.fillText(txt, 52, y);
      ctx.fillStyle = done ? GREEN : '#8a6d1a'; ctx.font = 'bold 13px Arial'; ctx.textAlign = 'right';
      ctx.fillText(val, 264, y); ctx.textAlign = 'left';
    });
    // mini chart
    ctx.fillStyle = '#dff2f7'; roundRect(28, 340, 104, 34, 8); ctx.fill();
    ctx.strokeStyle = TEAL; ctx.lineWidth = 2; circleStroke(58, 357, 13);
    ctx.fillStyle = TEAL; circle(58, 357, 3);
    ctx.strokeStyle = GOLD; ctx.beginPath(); ctx.moveTo(58, 357); ctx.lineTo(68, 347); ctx.stroke();
    ctx.fillStyle = INK; ctx.font = 'bold 12px Arial'; ctx.fillText('CHART 2.5 NM', 144, 353);
    ctx.font = '12px Arial'; ctx.fillText('dry front 2.8 NM NE', 144, 369);
  }
  function rightPanel(s) {
    panel(1014, 118, 252, 196);
    ctx.fillStyle = INK; ctx.font = 'bold 16px Arial'; ctx.textAlign = 'left';
    ctx.fillText('AIRFRAME', 1028, 144);
    ctx.font = 'bold 22px Arial'; ctx.textAlign = 'right'; ctx.fillText(s.airframe + '%', 1252, 144); ctx.textAlign = 'left';
    // plane diagram with damage tint on left wing
    ctx.strokeStyle = TEAL; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(1140, 156); ctx.lineTo(1140, 206); ctx.moveTo(1140, 176); ctx.lineTo(1194, 176);
    ctx.moveTo(1112, 202); ctx.lineTo(1168, 202); ctx.stroke();
    ctx.strokeStyle = RED;
    ctx.beginPath(); ctx.moveTo(1086, 176); ctx.lineTo(1140, 176); ctx.stroke();
    bar(1028, 228, 'L WING ' + s.wingL + '% — spray boom bent', s.wingL, RED);
    bar(1028, 256, 'ENGINE ' + s.engine + '% — power down 9%', s.engine, GOLD);
    ctx.fillStyle = INK; ctx.font = 'bold 16px Arial'; ctx.fillText('SEED TANK', 1028, 290);
    ctx.font = 'bold 22px Arial'; ctx.textAlign = 'right'; ctx.fillStyle = TEAL;
    ctx.fillText(Math.round(s.tank) + '%', 1252, 290); ctx.textAlign = 'left';
    bar(1028, 306, 'enough for ' + Math.floor(s.tank / 18) + ' more ring' + (Math.floor(s.tank / 18) === 1 ? '' : 's'), s.tank, TEAL);
    panel(1014, 322, 252, 66);
    ctx.fillStyle = INK; ctx.font = 'bold 16px Arial'; ctx.fillText('FUEL', 1028, 348);
    ctx.font = 'bold 22px Arial'; ctx.textAlign = 'right'; ctx.fillStyle = RED;
    ctx.fillText(Math.round(s.fuel) + '%', 1252, 348); ctx.textAlign = 'left';
    bar(1028, 372, 'range 8.5 NM · RWY 27 in reach', s.fuel, RED);
  }
  function decision(s) {
    if (!s.decision) return;
    panel(1014, 396, 252, 128, '#fff3d6');
    ctx.fillStyle = RED; ctx.font = 'bold 14px Arial'; ctx.textAlign = 'left';
    ctx.fillText('YOUR CALL', 1028, 420);
    // gold highlight on the seeded option, numbered badges like leader covers
    ctx.fillStyle = 'rgba(245,166,35,0.38)'; roundRect(1022, 428, 236, 44, 8); ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2.4; roundRect(1022, 428, 236, 44, 8); ctx.stroke();
    ctx.fillStyle = GOLD; circle(1042, 450, 13);
    ctx.fillStyle = INK; ctx.font = 'bold 16px Arial'; ctx.textAlign = 'center'; ctx.fillText('1', 1042, 456);
    ctx.fillStyle = '#e8ddc0'; circle(1042, 494, 13);
    ctx.fillStyle = INK; ctx.fillText('2', 1042, 500); ctx.textAlign = 'left';
    ctx.font = 'bold 17px Arial'; ctx.fillText('SEED NOW', 1064, 446);
    ctx.font = '13px Arial'; ctx.fillText('+900 · tank drops to ' + Math.max(0, Math.round(s.tank) - 18) + '%', 1064, 464);
    ctx.font = 'bold 16px Arial'; ctx.fillText('SAVE THE TANK', 1064, 490);
    ctx.font = '13px Arial'; ctx.fillText('+300 · last terrace stays dry', 1064, 508);
    ctx.fillStyle = '#8a6d1a'; ctx.font = 'bold 12px Arial'; ctx.textAlign = 'right';
    ctx.fillText('AUTO ' + Math.max(0, Math.ceil(s.callTimer)) + 'S', 1252, 420); ctx.textAlign = 'left';
  }
  function radio(s) {
    panel(14, 600, 436, 64);
    ctx.fillStyle = TEAL; circle(50, 632, 23);
    ctx.fillStyle = '#ffd9b3'; circle(50, 626, 11);
    ctx.fillStyle = '#5a3a1a'; ctx.beginPath(); ctx.arc(50, 622, 11, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = '#1d2733'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(50, 626, 14, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    ctx.fillStyle = INK; ctx.font = 'bold 14px Arial'; ctx.textAlign = 'left';
    ctx.fillText('MIRA · VESSA TOWER', 86, 622);
    ctx.font = '13.5px Arial';
    if (s.ringsDone >= s.ringsTotal) {
      ctx.fillText('“Seed Seven, all twelve rings are raining.', 86, 641);
      ctx.fillText('Bring her home on two seven. Wind calm.”', 86, 658);
    } else {
      ctx.fillText('“Seed Seven, ring ' + (s.ringsDone + 1) + ' is lit over the dry plot.', 86, 641);
      ctx.fillText('Rain on it and the valley drinks. Your call.”', 86, 658);
    }
  }
  function tape(x, name, val, sub, step) {
    ctx.fillStyle = 'rgba(29,39,51,0.92)'; roundRect(x, 300, 84, 190, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(245,166,35,0.5)'; ctx.lineWidth = 1.6; roundRect(x, 300, 84, 190, 8); ctx.stroke();
    ctx.fillStyle = '#9fd8e8'; ctx.font = 'bold 12px Arial'; ctx.textAlign = 'center';
    ctx.fillText(name, x + 42, 320);
    // scrolling numerals above/below the window, like leader tapes
    ctx.font = 'bold 14px Arial';
    [[-2, 344], [-1, 368], [1, 474]].forEach(([k, y]) => {
      ctx.fillStyle = 'rgba(255,255,255,0.78)';
      ctx.fillText(String(Math.max(0, val + k * step)), x + 42, y);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(x + 8, y - 4, 10, 2); ctx.fillRect(x + 66, y - 4, 10, 2);
    });
    ctx.fillStyle = GOLD; roundRect(x - 4, 384, 92, 46, 6); ctx.fill();
    ctx.fillStyle = INK; ctx.font = 'bold 34px Arial'; ctx.fillText(String(val), x + 42, 418);
    ctx.fillStyle = '#cfe8d8'; ctx.font = 'bold 11px Arial'; ctx.fillText(sub, x + 42, 448);
  }
  function banner(s) {
    // dark pill behind the banner so it reads clean over the wing
    ctx.fillStyle = 'rgba(24,34,26,0.88)'; roundRect(672, 552, 368, 76, 14); ctx.fill();
    ctx.strokeStyle = 'rgba(245,166,35,0.85)'; ctx.lineWidth = 2.4; roundRect(672, 552, 368, 76, 14); ctx.stroke();
    ctx.textAlign = 'center';
    ctx.font = 'bold 40px Arial'; ctx.fillStyle = GOLD;
    ctx.fillText('RAINMAKER! x' + s.combo, 856, 594);
    ctx.font = 'bold 16px Arial'; ctx.fillStyle = '#ffffff';
    ctx.fillText('+' + (750 * s.combo).toLocaleString('en-US') + ' · ON SPEED · CLEAN TURN ' + Math.abs(Math.round(s.bank)) + '°', 856, 618);
  }
  function depthStrip(s) {
    ctx.fillStyle = 'rgba(29,39,51,0.94)'; roundRect(330, 670, 620, 26, 8); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 15px Arial'; ctx.textAlign = 'center';
    ctx.fillText('14 SORTIES · 5 AIRCRAFT · 42 RAIN RINGS · 24 REFITS · 21 MEDALS · 4 VALLEYS', 640, 688);
  }
  function gauges(s) {
    ctx.fillStyle = INK; ctx.fillRect(0, 700, W, 100);
    const items = [
      ['SPEED KT', s.speed / 160, Math.round(s.speed)], ['BANK', (s.bank + 40) / 80, Math.round(s.bank) + '°'],
      ['ALT FT', s.alt / 1200, Math.round(s.alt)], ['VERT SPD', (s.vs + 900) / 1800, s.vs],
      ['HEADING', s.heading / 360, Math.round(s.heading) + '°'], ['TANK %', s.tank / 100, Math.round(s.tank)],
      ['FUEL %', s.fuel / 100, Math.round(s.fuel)],
    ];
    const chips = [['GEAR DOWN', GREEN], ['FLAPS 2', TEAL], ['SEED ARMED', GOLD], ['DRY FRONT', RED], ['ON BAND', GREEN], ['STALL 42', '#445']];
    chips.forEach(([txt, c], i) => chip(18 + i * 118, 706, txt, c, '#fff'));
    items.forEach(([name, frac, val], i) => {
      const cx = 92 + i * 128, cy = 754, r = 27;
      ctx.fillStyle = '#fdf6e3'; circle(cx, cy, r);
      ctx.strokeStyle = GOLD; ctx.lineWidth = 3; circleStroke(cx, cy, r);
      for (let k = 0; k <= 8; k++) {
        const a = Math.PI * 0.75 + k * Math.PI * 1.5 / 8;
        ctx.strokeStyle = INK; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * (r - 6), cy + Math.sin(a) * (r - 6)); ctx.lineTo(cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2)); ctx.stroke();
      }
      const a = Math.PI * 0.75 + clamp01(frac) * Math.PI * 1.5;
      ctx.strokeStyle = RED; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * (r - 7), cy + Math.sin(a) * (r - 7)); ctx.stroke();
      ctx.fillStyle = INK; circle(cx, cy, 4);
      ctx.font = 'bold 11.5px Arial'; ctx.textAlign = 'center'; ctx.fillStyle = '#cfe8d8';
      ctx.fillText(name, cx, 792);
      ctx.fillStyle = INK; ctx.font = 'bold 12.5px Arial'; ctx.fillText(String(val), cx, cy + 18);
    });
    ctx.fillStyle = '#cfe8d8'; ctx.font = '12px Arial'; ctx.textAlign = 'right';
    ctx.fillText('MOUSE aim · W/S pitch · A/D roll · F flaps · G gear · 1/2 decide · C view', 1266, 722);
    ctx.fillStyle = GOLD; ctx.font = 'bold 14px Arial';
    ctx.fillText('SV-3 RAINMAKER', 1266, 746);
    ctx.fillStyle = '#ffffff'; ctx.fillText('THROTTLE ' + Math.round(s.throttle * 100) + '%', 1266, 768);
  }
  // ---------- helpers ----------
  function panel(x, y, w, h, fill = CREAM) {
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; roundRect(x + 4, y + 5, w, h, 12); ctx.fill();
    ctx.fillStyle = fill; roundRect(x, y, w, h, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(122,74,0,0.55)'; ctx.lineWidth = 2; roundRect(x, y, w, h, 12); ctx.stroke();
  }
  function bar(x, y, txt, pct, color) {
    ctx.fillStyle = INK; ctx.font = '12px Arial'; ctx.textAlign = 'left'; ctx.fillText(txt, x, y - 4);
    ctx.fillStyle = '#e8ddc0'; roundRect(x, y, 224, 9, 4); ctx.fill();
    ctx.fillStyle = color; roundRect(x, y, 224 * clamp01(pct / 100), 9, 4); ctx.fill();
  }
  function chip(x, y, txt, bg, fg) {
    ctx.font = 'bold 12px Arial';
    const w = ctx.measureText(txt).width + 18;
    ctx.fillStyle = bg; roundRect(x, y, w, 22, 11); ctx.fill();
    ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.fillText(txt, x + w / 2, y + 15); ctx.textAlign = 'left';
    return w;
  }
  function label(x, y, txt, color) {
    ctx.font = 'bold 15px Arial';
    const w = ctx.measureText(txt).width + 22;
    ctx.fillStyle = 'rgba(253,246,227,0.96)'; roundRect(x - w / 2, y - 17, w, 25, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(122,74,0,0.45)'; ctx.lineWidth = 1.6; roundRect(x - w / 2, y - 17, w, 25, 7); ctx.stroke();
    ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.fillText(txt, x, y); ctx.textAlign = 'left';
  }
  function circle(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
  function circleStroke(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); }
  function blob(x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); }
  function tri(x0, y0, x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2); ctx.closePath(); ctx.fill(); }
  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function fmtTime(sec) { const m = Math.floor(sec / 60), ss = Math.floor(sec % 60); return m + ':' + String(ss).padStart(2, '0'); }
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }
}
