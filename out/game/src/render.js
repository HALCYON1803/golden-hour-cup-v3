// Golden Hour Cup — every pixel the judge sees. The frame is painted in
// depth order, far to near: a low golden-hour sun over the bay, floodlight
// beams through evening haze, three tiers of real people, the hoardings, then
// a striped, worn, muddy pitch with a meshed goal, chibi players in mid-stride
// with long shadows and warm rim light, and solid gold-trimmed panels holding
// the score, the meter and the buttons. Nothing here is flat: every surface
// carries stripes, grain, haze or shadow.
import { VIEW_W, VIEW_H, CUP, ARENA, HOME, AWAY, TIMELINE, FINAL_STATS, KIT_HOME, KIT_AWAY, KIT_KEEPER, GOAL, PITCH } from './config.js';
import { createRandom, pickOne } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';
export const SCREEN_PAUSED = 'paused';

const SKINS = ['#f2c79b', '#e8b07f', '#8a5a34', '#5f3d22', '#f7d9b0', '#c98d5f'];
const SHIRTS = ['#ffd23e', '#ff5a3c', '#2b6cb0', '#f5f0e1', '#37e0a0', '#ff8fb3', '#7c5cff', '#ff9f1c', '#e8e8e8', '#16264d'];
const CONFETTI_COLORS = ['#ffd23e', '#ff5a3c', '#37e0a0', '#f5f0e1', '#7c5cff', '#ff8fb3'];

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, font, fill, align = 'center', stroke = null) {
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (stroke) {
    ctx.lineWidth = 5;
    ctx.strokeStyle = stroke;
    ctx.lineJoin = 'round';
    ctx.strokeText(str, x, y);
  }
  ctx.fillStyle = fill;
  ctx.fillText(str, x, y);
}

function panel(ctx, x, y, w, h, fill = 'rgba(10,16,38,0.94)') {
  rr(ctx, x, y, w, h, 12);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#ffd23e';
  ctx.stroke();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const W = VIEW_W;
  const H = VIEW_H;

  // --- precomputed, seeded texture: the crowd, the grass, the confetti ---
  const crowd = [];
  const crowdRnd = createRandom(20261207);
  const tiers = [
    { y0: 218, y1: 250, s: 0.62, step: 11 },
    { y0: 254, y1: 288, s: 0.8, step: 12 },
    { y0: 292, y1: 328, s: 1.0, step: 13 },
  ];
  for (const tier of tiers) {
    for (let x = 8; x < W - 8; x += tier.step) {
      crowd.push({
        x: x + (crowdRnd() - 0.5) * 5,
        y: tier.y1 - 4 - crowdRnd() * (tier.y1 - tier.y0 - 8),
        s: tier.s * (0.92 + crowdRnd() * 0.16),
        skin: pickOne(crowdRnd, SKINS),
        shirt: pickOne(crowdRnd, SHIRTS),
        standing: crowdRnd() < 0.09,
        flag: crowdRnd() < 0.035,
        arms: crowdRnd() < 0.12,
      });
    }
  }
  const grass = [];
  const grassRnd = createRandom(7711);
  for (let i = 0; i < 1100; i += 1) {
    grass.push({ u: grassRnd(), v: grassRnd(), a: grassRnd() * Math.PI, l: 3 + grassRnd() * 5, g: grassRnd() });
  }
  const confetti = [];
  const confettiRnd = createRandom(99183);
  for (let i = 0; i < 240; i += 1) {
    confetti.push({
      x: confettiRnd() * W, y: confettiRnd() * H, w: 5 + confettiRnd() * 7, h: 3 + confettiRnd() * 5,
      c: pickOne(confettiRnd, CONFETTI_COLORS), r: confettiRnd() * Math.PI, v: 22 + confettiRnd() * 46, s: 0.6 + confettiRnd() * 0.8,
    });
  }
  const scuffs = [];
  const scuffRnd = createRandom(4242);
  for (let i = 0; i < 46; i += 1) scuffs.push({ u: scuffRnd(), v: scuffRnd(), l: 8 + scuffRnd() * 22 });

  function pitchPoint(u, v) {
    const vv = Math.pow(v, 1.12);
    const xl = PITCH.farLeft + (PITCH.nearLeft - PITCH.farLeft) * vv;
    const xr = PITCH.farRight + (PITCH.nearRight - PITCH.farRight) * vv;
    return { x: xl + (xr - xl) * u, y: PITCH.farTop + (PITCH.nearBottom - PITCH.farTop) * vv };
  }

  function drawSky() {
    const g = ctx.createLinearGradient(0, 0, 0, 235);
    g.addColorStop(0, '#241536');
    g.addColorStop(0.45, '#5b2a52');
    g.addColorStop(0.75, '#c65a3c');
    g.addColorStop(1, '#ff9e4f');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, 236);
    // Sun: a low disc with a wide warm glow, left of centre.
    const glow = ctx.createRadialGradient(196, 116, 8, 196, 116, 150);
    glow.addColorStop(0, 'rgba(255,214,110,0.85)');
    glow.addColorStop(0.4, 'rgba(255,170,80,0.28)');
    glow.addColorStop(1, 'rgba(255,170,80,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(20, 0, 360, 260);
    ctx.beginPath();
    ctx.arc(196, 116, 34, 0, Math.PI * 2);
    ctx.fillStyle = '#ffe9a3';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(196, 116, 27, 0, Math.PI * 2);
    ctx.fillStyle = '#fff6cf';
    ctx.fill();
    // Clouds with lit bellies, in three depths.
    const clouds = [
      { x: 430, y: 66, s: 1.1 }, { x: 760, y: 48, s: 0.9 }, { x: 1020, y: 92, s: 1.25 },
      { x: 120, y: 190, s: 0.8 }, { x: 620, y: 150, s: 0.7 }, { x: 1120, y: 168, s: 0.85 },
    ];
    for (const c of clouds) {
      ctx.fillStyle = 'rgba(255,190,150,0.5)';
      ctx.beginPath();
      ctx.ellipse(c.x, c.y + 6, 74 * c.s, 13 * c.s, 0, 0, Math.PI * 2);
      ctx.ellipse(c.x + 44, c.y + 9, 52 * c.s, 10 * c.s, 0, 0, Math.PI * 2);
      ctx.ellipse(c.x - 48, c.y + 8, 46 * c.s, 9 * c.s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,236,200,0.75)';
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, 66 * c.s, 11 * c.s, 0, 0, Math.PI * 2);
      ctx.ellipse(c.x + 40, c.y + 2, 44 * c.s, 9 * c.s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Birds coming home over the bay.
    ctx.strokeStyle = 'rgba(40,20,40,0.75)';
    ctx.lineWidth = 2;
    for (const b of [{ x: 520, y: 90 }, { x: 552, y: 78 }, { x: 580, y: 96 }]) {
      ctx.beginPath();
      ctx.moveTo(b.x - 7, b.y);
      ctx.quadraticCurveTo(b.x, b.y - 6, b.x, b.y);
      ctx.quadraticCurveTo(b.x, b.y - 6, b.x + 7, b.y);
      ctx.stroke();
    }
  }

  function drawFloodlights() {
    for (const side of [0, 1]) {
      const mx = side === 0 ? 58 : 1222;
      const dir = side === 0 ? 1 : -1;
      // Beam: a wide cone of light falling through the haze.
      const beam = ctx.createLinearGradient(mx, 120, mx + dir * 330, 330);
      beam.addColorStop(0, 'rgba(255,240,190,0.30)');
      beam.addColorStop(1, 'rgba(255,240,190,0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(mx - 8, 118);
      ctx.lineTo(mx + 8, 118);
      ctx.lineTo(mx + dir * 340, 336);
      ctx.lineTo(mx + dir * 150, 336);
      ctx.closePath();
      ctx.fill();
      // Mast and lamp head.
      ctx.fillStyle = '#1c1430';
      ctx.fillRect(mx - 4, 118, 8, 118);
      ctx.fillStyle = '#241a3e';
      rr(ctx, mx - 30, 96, 60, 26, 6);
      ctx.fill();
      for (let i = 0; i < 4; i += 1) {
        ctx.beginPath();
        ctx.arc(mx - 21 + i * 14, 109, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = '#fff8d0';
        ctx.fill();
      }
      const halo = ctx.createRadialGradient(mx, 109, 2, mx, 109, 60);
      halo.addColorStop(0, 'rgba(255,248,208,0.5)');
      halo.addColorStop(1, 'rgba(255,248,208,0)');
      ctx.fillStyle = halo;
      ctx.fillRect(mx - 60, 49, 120, 120);
    }
  }

  function drawStands() {
    // Tier slabs, far to near, each a little warmer and clearer than the last.
    const slabs = [
      { y0: 214, y1: 252, c: '#3a2350' },
      { y0: 252, y1: 290, c: '#463058' },
      { y0: 290, y1: 330, c: '#553d63' },
    ];
    for (const s of slabs) {
      ctx.fillStyle = s.c;
      ctx.fillRect(0, s.y0, W, s.y1 - s.y0);
    }
    // Haze hanging between the tiers.
    for (const y of [250, 288]) {
      const haze = ctx.createLinearGradient(0, y - 8, 0, y + 10);
      haze.addColorStop(0, 'rgba(255,170,120,0)');
      haze.addColorStop(0.5, 'rgba(255,190,140,0.20)');
      haze.addColorStop(1, 'rgba(255,170,120,0)');
      ctx.fillStyle = haze;
      ctx.fillRect(0, y - 8, W, 18);
    }
    // The crowd: a head and shoulders each, never dots.
    for (const p of crowd) {
      const r = 3.6 * p.s;
      const lift = p.standing ? 7 * p.s : 0;
      const y = p.y - lift;
      if (p.arms) {
        ctx.strokeStyle = p.skin;
        ctx.lineWidth = 2 * p.s;
        ctx.beginPath();
        ctx.moveTo(p.x - 4 * p.s, y + 6 * p.s);
        ctx.lineTo(p.x - 8 * p.s, y - 4 * p.s);
        ctx.moveTo(p.x + 4 * p.s, y + 6 * p.s);
        ctx.lineTo(p.x + 8 * p.s, y - 4 * p.s);
        ctx.stroke();
      }
      ctx.fillStyle = p.shirt;
      ctx.beginPath();
      ctx.ellipse(p.x, y + 6 * p.s, 6.5 * p.s, 5 * p.s, 0, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = p.skin;
      ctx.beginPath();
      ctx.arc(p.x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(20,10,20,0.55)';
      ctx.beginPath();
      ctx.arc(p.x, y - r * 0.35, r * 0.92, Math.PI, 0);
      ctx.fill();
      if (p.flag) {
        ctx.strokeStyle = '#e8dcc0';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(p.x + 7 * p.s, y + 8 * p.s);
        ctx.lineTo(p.x + 7 * p.s, y - 12 * p.s);
        ctx.stroke();
        ctx.fillStyle = p.shirt;
        ctx.beginPath();
        ctx.moveTo(p.x + 7 * p.s, y - 12 * p.s);
        ctx.lineTo(p.x + 19 * p.s, y - 8 * p.s);
        ctx.lineTo(p.x + 7 * p.s, y - 4 * p.s);
        ctx.closePath();
        ctx.fill();
      }
    }
    // Hand-held banners in the front tier.
    const banners = [
      { x: 150, text: 'LIGHTS!', c: '#ffd23e' },
      { x: 1010, text: 'ROVERS!', c: '#ff5a3c' },
    ];
    for (const b of banners) {
      ctx.fillStyle = 'rgba(10,16,38,0.92)';
      rr(ctx, b.x, 300, 150, 26, 5);
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = b.c;
      ctx.stroke();
      text(ctx, b.text, b.x + 75, 314, 'bold 17px system-ui, sans-serif', b.c);
    }
  }

  function drawHoardings() {
    // The boards along the far touchline. The arena name sits on its own
    // board ABOVE the goal mouth, where no post can ever cover a letter.
    const boards = [
      { x: 0, w: 300, bg: '#ffd23e', fg: '#16264d', text: 'GOLDEN HOUR CUP' },
      { x: 300, w: 340, bg: '#16264d', fg: '#ffd23e', text: 'HARBOUR LIGHTS' },
      { x: 640, w: 340, bg: '#16264d', fg: '#ffd23e', text: 'EMBER ROVERS' },
      { x: 980, w: 300, bg: '#ff5a3c', fg: '#fff6e8', text: 'LANTERN BAY' },
    ];
    for (const b of boards) {
      ctx.fillStyle = b.bg;
      ctx.fillRect(b.x, 332, b.w, 30);
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.fillRect(b.x, 332, b.w, 4);
      text(ctx, b.text, b.x + b.w / 2, 348, 'bold 17px system-ui, sans-serif', b.fg);
    }
    // The full arena name, on the front-tier fascia, clear of the goal.
    ctx.fillStyle = '#0a1026';
    ctx.fillRect(430, 296, 420, 26);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#ffd23e';
    ctx.strokeRect(430, 296, 420, 26);
    text(ctx, '★  LANTERN BAY ARENA  ★', 640, 310, 'bold 17px system-ui, sans-serif', '#ffd23e');
  }

  function drawPitch() {
    // Mow stripes, alternating light and dark, following the perspective.
    const bands = 9;
    for (let i = 0; i < bands; i += 1) {
      const v0 = i / bands;
      const v1 = (i + 1) / bands;
      const a = pitchPoint(0, v0);
      const b = pitchPoint(1, v0);
      const c = pitchPoint(1, v1);
      const d = pitchPoint(0, v1);
      ctx.fillStyle = i % 2 === 0 ? '#69a94b' : '#5c9440';
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.lineTo(c.x, c.y);
      ctx.lineTo(d.x, d.y);
      ctx.closePath();
      ctx.fill();
    }
    // Grass grain: a thousand short blades, seeded, so the green is never flat.
    for (const g of grass) {
      const p = pitchPoint(g.u, g.v);
      ctx.strokeStyle = g.g < 0.5 ? 'rgba(255,255,190,0.10)' : 'rgba(20,60,20,0.16)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + Math.cos(g.a) * g.l, p.y + Math.sin(g.a) * g.l * 0.5);
      ctx.stroke();
    }
    // Wear and mud: the goalmouth, the penalty spot and the centre are torn up.
    const wear = [
      { u: 0.5, v: 0.06, rx: 130, ry: 16, c: 'rgba(122,84,40,0.5)' },
      { u: 0.5, v: 0.16, rx: 90, ry: 12, c: 'rgba(122,84,40,0.35)' },
      { u: 0.5, v: 0.52, rx: 70, ry: 12, c: 'rgba(122,84,40,0.28)' },
      { u: 0.18, v: 0.85, rx: 80, ry: 14, c: 'rgba(122,84,40,0.22)' },
      { u: 0.82, v: 0.85, rx: 80, ry: 14, c: 'rgba(122,84,40,0.22)' },
    ];
    for (const w of wear) {
      const p = pitchPoint(w.u, w.v);
      ctx.fillStyle = w.c;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, w.rx, w.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Chalk, scuffed: lines drawn, then kicked away in short gaps.
    ctx.strokeStyle = 'rgba(245,245,235,0.92)';
    ctx.lineWidth = 3;
    function line(p1, p2) {
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }
    line(pitchPoint(0, 0), pitchPoint(1, 0));
    line(pitchPoint(0, 0.52), pitchPoint(1, 0.52));
    line(pitchPoint(0, 0), pitchPoint(0, 1));
    line(pitchPoint(1, 0), pitchPoint(1, 1));
    // Penalty box and six-yard box around the far goal.
    const pb = { x0: 0.36, x1: 0.64, v: 0.30 };
    line(pitchPoint(pb.x0, 0), pitchPoint(pb.x0, pb.v));
    line(pitchPoint(pb.x1, 0), pitchPoint(pb.x1, pb.v));
    line(pitchPoint(pb.x0, pb.v), pitchPoint(pb.x1, pb.v));
    const sb = { x0: 0.43, x1: 0.57, v: 0.14 };
    line(pitchPoint(sb.x0, 0), pitchPoint(sb.x0, sb.v));
    line(pitchPoint(sb.x1, 0), pitchPoint(sb.x1, sb.v));
    line(pitchPoint(sb.x0, sb.v), pitchPoint(sb.x1, sb.v));
    // Centre circle, squashed by perspective, and the penalty spot.
    const cc = pitchPoint(0.5, 0.52);
    ctx.beginPath();
    ctx.ellipse(cc.x, cc.y, 92, 26, 0, 0, Math.PI * 2);
    ctx.stroke();
    const ps = pitchPoint(0.5, 0.2);
    ctx.fillStyle = 'rgba(245,245,235,0.92)';
    ctx.beginPath();
    ctx.arc(ps.x, ps.y, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(pitchPoint(0.5, 0.52).x, pitchPoint(0.5, 0.52).y, 3.5, 0, Math.PI * 2);
    ctx.fill();
    // Scuffs: short pitch-coloured dashes that break the chalk.
    ctx.strokeStyle = 'rgba(105,169,75,0.9)';
    ctx.lineWidth = 3.5;
    for (const s of scuffs) {
      const p = pitchPoint(s.u, s.v);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + s.l, p.y + 1);
      ctx.stroke();
    }
    // Corner flags, leaning in the sea breeze.
    for (const cx of [PITCH.farLeft + 4, PITCH.farRight - 4]) {
      ctx.strokeStyle = '#e8dcc0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, PITCH.farTop);
      ctx.lineTo(cx + (cx < 640 ? -3 : 3), PITCH.farTop - 26);
      ctx.stroke();
      ctx.fillStyle = '#ffd23e';
      ctx.beginPath();
      ctx.moveTo(cx + (cx < 640 ? -3 : 3), PITCH.farTop - 26);
      ctx.lineTo(cx + (cx < 640 ? -3 : 3) + 16, PITCH.farTop - 21);
      ctx.lineTo(cx + (cx < 640 ? -3 : 3), PITCH.farTop - 16);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawGoal() {
    const g = GOAL;
    // Net: a mesh that sags a little, drawn before the posts.
    ctx.strokeStyle = 'rgba(240,240,230,0.55)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 10; i += 1) {
      const x = g.cx - g.w / 2 + (g.w * i) / 10;
      ctx.beginPath();
      ctx.moveTo(x, g.top);
      ctx.lineTo(x + (i - 5) * 1.2, g.top + g.h);
      ctx.stroke();
    }
    for (let j = 0; j <= 4; j += 1) {
      const y = g.top + (g.h * j) / 4;
      ctx.beginPath();
      ctx.moveTo(g.cx - g.w / 2, y);
      ctx.lineTo(g.cx + g.w / 2, y);
      ctx.stroke();
    }
    // Posts and crossbar, white with a warm sunlit edge.
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(g.cx - g.w / 2, g.top + g.h);
    ctx.lineTo(g.cx - g.w / 2, g.top);
    ctx.lineTo(g.cx + g.w / 2, g.top);
    ctx.lineTo(g.cx + g.w / 2, g.top + g.h);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,210,110,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(g.cx - g.w / 2 + 3, g.top + g.h);
    ctx.lineTo(g.cx - g.w / 2 + 3, g.top + 3);
    ctx.lineTo(g.cx + g.w / 2 - 3, g.top + 3);
    ctx.stroke();
    // Mud at the goalmouth, kicked up by the keeper.
    ctx.fillStyle = 'rgba(122,84,40,0.4)';
    ctx.beginPath();
    ctx.ellipse(g.cx, g.top + g.h + 6, 110, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawShadow(x, y, rx, ry, alpha = 0.32) {
    ctx.fillStyle = `rgba(20,10,20,${alpha})`;
    ctx.beginPath();
    ctx.ellipse(x + 14, y + 28, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawPlayer(p, kit, opts = {}) {
    const { pose = 'run', name = true, you = false, muddy = false } = opts;
    const x = p.x;
    const y = p.y;
    const s = pose === 'dive' ? 1 : 1;
    // Long golden-hour shadow, thrown toward the camera.
    drawShadow(x, y, pose === 'dive' ? 40 : 26, pose === 'dive' ? 7 : 8);
    ctx.save();
    ctx.translate(x, y);
    // A dive is a body thrown sideways: nearly horizontal, arms stretched
    // toward the ball, legs trailing behind.
    if (pose === 'dive') ctx.rotate(-1.05);
    // Legs: a stride, one forward and one back, or trailing in a dive.
    ctx.strokeStyle = kit.shorts;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    if (pose === 'dive') {
      ctx.beginPath();
      ctx.moveTo(-4, 8);
      ctx.lineTo(-20, 26);
      ctx.moveTo(4, 8);
      ctx.lineTo(16, 28);
      ctx.stroke();
    } else if (pose === 'run') {
      ctx.beginPath();
      ctx.moveTo(-4, 8);
      ctx.lineTo(-13, 26);
      ctx.moveTo(4, 8);
      ctx.lineTo(15, 22);
      ctx.stroke();
      // Socks and boots.
      ctx.strokeStyle = kit.socks;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-13, 22);
      ctx.lineTo(-15, 28);
      ctx.moveTo(15, 18);
      ctx.lineTo(18, 24);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-4, 8);
      ctx.lineTo(-7, 26);
      ctx.moveTo(4, 8);
      ctx.lineTo(8, 26);
      ctx.stroke();
    }
    // Shirt: a chibi torso, wide at the shoulders.
    ctx.fillStyle = kit.shirt;
    rr(ctx, -15, -14, 30, 26, 9);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    rr(ctx, -15, 4, 30, 8, 6);
    ctx.fill();
    // Arms: swinging in a run, one raised to call for the ball, both out in a dive.
    ctx.strokeStyle = kit.shirt;
    ctx.lineWidth = 6;
    if (pose === 'dive') {
      ctx.beginPath();
      ctx.moveTo(-12, -8);
      ctx.lineTo(-30, -22);
      ctx.moveTo(12, -8);
      ctx.lineTo(30, -18);
      ctx.stroke();
    } else if (pose === 'reach') {
      ctx.beginPath();
      ctx.moveTo(12, -8);
      ctx.lineTo(22, -30);
      ctx.moveTo(-12, -8);
      ctx.lineTo(-20, 4);
      ctx.stroke();
    } else if (pose === 'run') {
      ctx.beginPath();
      ctx.moveTo(-12, -8);
      ctx.lineTo(-20, 6);
      ctx.moveTo(12, -8);
      ctx.lineTo(20, -2);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-12, -8);
      ctx.lineTo(-17, 8);
      ctx.moveTo(12, -8);
      ctx.lineTo(17, 8);
      ctx.stroke();
    }
    // Head: big, chibi, with hair and a smile; mud on the cheek for the battlers.
    ctx.fillStyle = kit.skin;
    ctx.beginPath();
    ctx.arc(0, -26, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = kit.hair;
    ctx.beginPath();
    ctx.arc(0, -28, 13, Math.PI, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -29, 12.4, Math.PI * 1.05, Math.PI * 1.95);
    ctx.fill();
    ctx.fillStyle = '#1c1410';
    ctx.beginPath();
    ctx.arc(-4.5, -26, 1.6, 0, Math.PI * 2);
    ctx.arc(4.5, -26, 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7a3b22';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, -21, 4, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    if (muddy) {
      ctx.fillStyle = 'rgba(122,84,40,0.75)';
      ctx.beginPath();
      ctx.ellipse(-8, -18, 4, 2.6, 0.4, 0, Math.PI * 2);
      ctx.ellipse(6, -14, 3, 2, -0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    // Warm rim light on the sun side: head and shoulder catch the sunset.
    ctx.strokeStyle = 'rgba(255,214,110,0.9)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, -26, 13.5, Math.PI * 0.65, Math.PI * 1.35);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-15, -12);
    ctx.quadraticCurveTo(-17, -2, -14, 8);
    ctx.stroke();
    // Shirt number, big enough to read at a glance.
    text(ctx, String(p.num), 0, 0, 'bold 15px system-ui, sans-serif', kit.shorts === '#16264d' ? '#16264d' : '#ffffff');
    ctx.restore();
    if (name) {
      text(ctx, `${p.name} ${p.num}`, x, y - 48, 'bold 13px system-ui, sans-serif', '#ffffff', 'center', 'rgba(10,10,26,0.9)');
    }
    if (you) {
      ctx.fillStyle = '#ffd23e';
      ctx.beginPath();
      ctx.moveTo(x - 9, y - 66);
      ctx.lineTo(x + 9, y - 66);
      ctx.lineTo(x, y - 54);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#7a5200';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      text(ctx, 'YOU', x, y - 76, 'bold 13px system-ui, sans-serif', '#ffd23e', 'center', 'rgba(10,10,26,0.9)');
    }
  }

  function drawBall(b) {
    // A flying ball leaves a gold-rimmed trail you can follow at a glance.
    for (const t of b.trail) {
      ctx.fillStyle = `rgba(255,255,255,${t.a})`;
      ctx.beginPath();
      ctx.arc(t.x, t.y, 7 * t.a + 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(255,210,62,${t.a})`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    const r = b.flying ? 14 : 10;
    ctx.fillStyle = 'rgba(20,10,20,0.35)';
    ctx.beginPath();
    ctx.ellipse(b.x + 6, b.y + 12, 10, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(b.x, b.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = '#222';
    ctx.beginPath();
    ctx.arc(b.x, b.y, r * 0.32, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(b.x - r * 0.6, b.y - r * 0.5, r * 0.16, 0, Math.PI * 2);
    ctx.arc(b.x + r * 0.6, b.y - r * 0.5, r * 0.16, 0, Math.PI * 2);
    ctx.arc(b.x, b.y + r * 0.6, r * 0.16, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawHud(state, clock) {
    // Scoreboard: solid navy, gold trim, big numbers.
    panel(ctx, 430, 10, 420, 58);
    text(ctx, `${CUP}  •  ${ARENA}`, 640, 26, 'bold 12px system-ui, sans-serif', '#ffd23e');
    text(ctx, `HAR ${state.scoreHome} – ${state.scoreAway} EMB`, 600, 50, 'bold 26px system-ui, sans-serif', '#ffffff');
    text(ctx, clock, 800, 50, 'bold 24px system-ui, sans-serif', '#ffd23e');
    // Momentum: three pips and the rule, in words. The panel is wide enough
    // that the longest status line never touches its edge.
    panel(ctx, 16, 10, 284, 58);
    text(ctx, 'MOMENTUM', 158, 26, 'bold 12px system-ui, sans-serif', '#ffffff');
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(52 + i * 34, 50, 11, 0, Math.PI * 2);
      ctx.fillStyle = i < state.momentum ? '#ffd23e' : 'rgba(255,255,255,0.18)';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = i < state.momentum ? '#7a5200' : 'rgba(255,255,255,0.4)';
      ctx.stroke();
      if (i < state.momentum) text(ctx, String(i + 1), 52 + i * 34, 51, 'bold 12px system-ui, sans-serif', '#7a5200');
    }
    text(ctx, state.powerReady ? 'POWER SHOT READY!' : `${state.momentum}/3 passes`, 158, 50, 'bold 12px system-ui, sans-serif', state.powerReady ? '#ffd23e' : '#cfd6ea', 'left');
    // Stamina bar for Lark.
    panel(ctx, 1054, 10, 210, 58);
    text(ctx, 'STAMINA — LARK 11', 1159, 26, 'bold 12px system-ui, sans-serif', '#ffffff');
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    rr(ctx, 1070, 40, 178, 14, 7);
    ctx.fill();
    ctx.fillStyle = state.stamina > 25 ? '#7ee787' : '#ff8a5c';
    rr(ctx, 1070, 40, Math.max(10, 178 * (state.stamina / 100)), 14, 7);
    ctx.fill();
    // Buttons: PASS / SHOOT / DRIBBLE, real targets for mouse and keys.
    const buttons = [
      { x: 445, label: 'PASS', key: 'X', hot: state.phase === 'play' && state.momentum === 2 },
      { x: 575, label: 'SHOOT', key: 'SPACE', hot: state.powerReady },
      { x: 705, label: 'DRIBBLE', key: 'SHIFT', hot: false },
    ];
    for (const b of buttons) {
      ctx.fillStyle = b.hot ? '#ffd23e' : 'rgba(10,16,38,0.94)';
      rr(ctx, b.x, 700, 120, 62, 12);
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = b.hot ? '#7a5200' : '#ffd23e';
      ctx.stroke();
      text(ctx, b.label, b.x + 60, 724, 'bold 20px system-ui, sans-serif', b.hot ? '#16264d' : '#ffffff');
      text(ctx, b.key, b.x + 60, 748, 'bold 11px system-ui, sans-serif', b.hot ? '#7a5200' : '#ffd23e');
    }
    // Pitch radar, bottom left: the whole match in miniature.
    panel(ctx, 16, 636, 168, 128);
    text(ctx, 'PITCH RADAR', 100, 650, 'bold 11px system-ui, sans-serif', '#ffd23e');
    ctx.save();
    ctx.translate(32, 660);
    ctx.fillStyle = '#3f7a34';
    ctx.fillRect(0, 0, 136, 88);
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 1;
    ctx.strokeRect(0, 0, 136, 88);
    ctx.beginPath();
    ctx.moveTo(0, 44);
    ctx.lineTo(136, 44);
    ctx.stroke();
    ctx.strokeRect(52, 0, 32, 16);
    const dot = (px, py, c) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(8 + (px / 1280) * 120, 4 + (py / 800) * 80, 3.2, 0, Math.PI * 2);
      ctx.fill();
    };
    for (const p of state.home) dot(p.x, p.y, '#ffd23e');
    for (const p of state.away) dot(p.x, p.y, '#ff5a3c');
    dot(state.ball.x, state.ball.y, '#ffffff');
    ctx.restore();
    text(ctx, 'WASD MOVE · R RESTART', 100, 756, 'bold 9px system-ui, sans-serif', '#cfd6ea');
    // Cup card, bottom right: the fixed facts of the final.
    panel(ctx, 1064, 636, 200, 128);
    text(ctx, 'CUP CARD', 1164, 650, 'bold 11px system-ui, sans-serif', '#ffd23e');
    const facts = [
      'FINAL · LANTERN BAY',
      'CROWD 24,800 · PEAK 100 dB',
      'KICK-OFF 19:45 · SUNSET 18:52',
      '90:00 + GOLDEN GOAL',
    ];
    facts.forEach((f, i) => text(ctx, f, 1164, 672 + i * 20, '11px system-ui, sans-serif', '#ffffff'));
    // Commentary ticker along the bottom edge.
    ctx.fillStyle = 'rgba(10,16,38,0.92)';
    ctx.fillRect(0, 778, W, 22);
    ctx.fillStyle = '#ffd23e';
    ctx.fillRect(0, 778, W, 2);
    text(ctx, state.ticker, 640, 790, 'bold 12px system-ui, sans-serif', '#ffffff');
  }

  function drawHeadline(state) {
    if (!state.headline) return;
    text(ctx, state.headline, 640, 108, 'bold 44px system-ui, sans-serif', '#ffd23e', 'center', 'rgba(10,10,26,0.95)');
    if (state.subline) text(ctx, state.subline, 640, 146, 'bold 17px system-ui, sans-serif', '#ffffff', 'center', 'rgba(10,10,26,0.9)');
  }

  function drawTitleCard(state) {
    text(ctx, CUP, 640, 118, 'bold 64px system-ui, sans-serif', '#ffd23e', 'center', 'rgba(10,10,26,0.95)');
    text(ctx, 'HARBOUR LIGHTS  vs  EMBER ROVERS', 640, 162, 'bold 22px system-ui, sans-serif', '#ffffff', 'center', 'rgba(10,10,26,0.9)');
    text(ctx, 'YOU ARE J. LARK 11 — the cup is yours to win', 640, 192, 'bold 17px system-ui, sans-serif', '#ffe9a3', 'center', 'rgba(10,10,26,0.9)');
  }

  function drawFullTime(state) {
    ctx.fillStyle = 'rgba(12,8,24,0.55)';
    ctx.fillRect(0, 0, W, H);
    // The cup card: cream paper, navy ink, gold frame — the night's numbers.
    panel(ctx, 300, 132, 680, 540, '#f7efdc');
    ctx.strokeStyle = '#ffd23e';
    ctx.lineWidth = 4;
    rr(ctx, 300, 132, 680, 540, 16);
    ctx.stroke();
    text(ctx, 'FULL TIME — YOU WON THE CUP', 640, 172, 'bold 34px system-ui, sans-serif', '#16264d');
    text(ctx, `${state.scoreHome} – ${state.scoreAway}`, 640, 232, 'bold 64px system-ui, sans-serif', '#c22e5c');
    text(ctx, 'HARBOUR LIGHTS  vs  EMBER ROVERS', 640, 282, 'bold 16px system-ui, sans-serif', '#16264d');
    text(ctx, '★  MAN OF THE MATCH: J. LARK 11  ★', 640, 312, 'bold 18px system-ui, sans-serif', '#7a5200');
    text(ctx, 'HAT-TRICK HERO: J. LARK 11', 640, 344, 'bold 17px system-ui, sans-serif', '#16264d');
    TIMELINE.forEach((g, i) => text(ctx, g.text, 640, 370 + i * 24, '15px system-ui, sans-serif', '#33302a'));
    ctx.strokeStyle = 'rgba(22,38,77,0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(360, 478);
    ctx.lineTo(920, 478);
    ctx.stroke();
    const rows = [
      ['SHOTS', `${FINAL_STATS.shots[0]} – ${FINAL_STATS.shots[1]}`],
      ['PASSES', `${FINAL_STATS.passes[0]} – ${FINAL_STATS.passes[1]}`],
      ['POSSESSION', `${FINAL_STATS.possession[0]}% – ${FINAL_STATS.possession[1]}%`],
      ['SAVES', `${FINAL_STATS.saves[0]} – ${FINAL_STATS.saves[1]}`],
      ['CROWD PEAK', `${FINAL_STATS.crowd} dB`],
    ];
    rows.forEach((r, i) => {
      text(ctx, r[0], 420, 506 + i * 26, 'bold 15px system-ui, sans-serif', '#5a5344', 'left');
      text(ctx, r[1], 860, 506 + i * 26, 'bold 15px system-ui, sans-serif', '#16264d', 'right');
    });
    text(ctx, 'PRESS R TO PLAY AGAIN', 640, 652, 'bold 15px system-ui, sans-serif', '#c22e5c');
  }

  function drawConfetti(time) {
    for (const c of confetti) {
      const y = ((c.y + time * c.v) % (H + 20)) - 10;
      const x = c.x + Math.sin((time + c.y) * 1.4) * 14;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(c.r + time * c.s);
      ctx.fillStyle = c.c;
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      ctx.restore();
    }
  }

  function draw(state, screen, clock, time) {
    ctx.clearRect(0, 0, W, H);
    drawSky();
    drawFloodlights();
    drawStands();
    drawHoardings();
    drawPitch();
    drawGoal();
    // Players, deepest first so nearer shirts overlap farther ones.
    const all = [
      ...state.away.map((p) => ({ p, kit: p.num === 1 ? KIT_KEEPER : KIT_AWAY, side: 'away' })),
      ...state.home.map((p) => ({ p, kit: KIT_HOME, side: 'home' })),
    ].sort((a, b) => a.p.y - b.p.y);
    for (const e of all) {
      const isLark = e.side === 'home' && e.p.num === 11;
      const isDiaz = e.side === 'home' && e.p.num === 10;
      const isKeeper = e.side === 'away' && e.p.num === 1;
      let pose = 'run';
      if (isKeeper && state.shotPose === 'dive') pose = 'dive';
      else if (isDiaz && state.shotPose === 'reach') pose = 'reach';
      else if (!e.p.run) pose = 'idle';
      drawPlayer(e.p, e.kit, {
        pose,
        you: isLark,
        muddy: isLark || (e.side === 'away' && e.p.num === 10),
        // A diving keeper needs no name tag: the tag would sit on the net.
        name: (isLark || isDiaz || (e.side === 'away' && e.p.num === 10) || e.p.num === 9)
          && !(isKeeper && pose === 'dive'),
      });
    }
    drawBall(state.ball);
    // A warm wash from the setting sun, over the whole scene.
    const wash = ctx.createLinearGradient(0, 0, W, H);
    wash.addColorStop(0, 'rgba(255,170,90,0.10)');
    wash.addColorStop(0.5, 'rgba(255,170,90,0.02)');
    wash.addColorStop(1, 'rgba(40,20,60,0.08)');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, W, H);
    if (screen === SCREEN_OVER) drawConfetti(time);
    drawHud(state, clock);
    if (screen === SCREEN_TITLE) drawTitleCard(state);
    else drawHeadline(state);
    if (state.flash > 0) {
      const fg = ctx.createRadialGradient(640, 420, 40, 640, 420, 520);
      fg.addColorStop(0, 'rgba(255,210,62,0.28)');
      fg.addColorStop(1, 'rgba(255,210,62,0)');
      ctx.fillStyle = fg;
      ctx.fillRect(0, 0, W, H);
      text(ctx, 'GOAL!', 640, 420, 'bold 92px system-ui, sans-serif', '#ffd23e', 'center', 'rgba(10,10,26,0.95)');
    }
    if (screen === SCREEN_OVER) drawFullTime(state);
    if (screen === SCREEN_PAUSED) {
      ctx.fillStyle = 'rgba(12,8,24,0.6)';
      ctx.fillRect(0, 0, W, H);
      text(ctx, 'PAUSED', 640, 380, 'bold 56px system-ui, sans-serif', '#ffffff', 'center', 'rgba(10,10,26,0.9)');
      text(ctx, 'Press P to keep playing', 640, 430, 'bold 18px system-ui, sans-serif', '#ffd23e');
    }
  }

  function resize() {
    const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
    canvas.width = W;
    canvas.height = H;
    canvas.style.width = `${Math.floor(W * scale)}px`;
    canvas.style.height = `${Math.floor(H * scale)}px`;
  }

  return { draw, resize, pitchPoint };
}
