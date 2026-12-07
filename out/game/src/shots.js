// The four screenshots, staged from the real world: each one sets the match
// to an exact minute, score and meter, places every shirt where the story
// puts it, and lets the renderer paint the frame. The numbers never drift
// between shots because every shot is set here, in one place.
import { PHASE_TITLE, PHASE_PLAY, PHASE_OVER } from './world.js';
import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_OVER } from './render.js';

/** Lark's run cycle and the keeper's dive are poses, not states. */
function place(state, spots) {
  state.home.forEach((p, i) => { p.x = spots.home[i][0]; p.y = spots.home[i][1]; p.run = spots.home[i][2] ?? 1; });
  state.away.forEach((p, i) => { p.x = spots.away[i][0]; p.y = spots.away[i][1]; p.run = spots.away[i][2] ?? 1; });
}

export function stageShot(name, world) {
  const s = world.state;
  world.reset();
  if (name === 'momentum') {
    s.phase = PHASE_PLAY;
    s.clock = 77 * 60;
    s.scoreHome = 1;
    s.scoreAway = 1;
    s.momentum = 2;
    s.powerReady = false;
    s.stamina = 78;
    s.headline = 'PASS NOW';
    s.subline = 'Third pass fills the meter — Diaz is open';
    s.ticker = "77' — ONE MORE PASS AND THE POWER SHOT IS LOADED. DIAZ 10 IS FREE ON THE RIGHT.";
    s.shotPose = 'reach';
    place(s, {
      // Lark carries it through the middle; Diaz stands CLEAR on the right
      // wing, far from Lark and from any red shirt. Fenn holds the right
      // half-space and Brine guards the near post — nobody hides behind
      // the buttons at the bottom of the frame.
      home: [[640, 640, 1], [1010, 560, 0], [380, 600, 1], [950, 728, 0], [250, 745, 0]],
      away: [[520, 540, 1], [780, 500, 1], [700, 460, 1], [470, 440, 1], [640, 406, 0]],
    });
    s.ball.x = 654;
    s.ball.y = 670;
    s.holder = 'home0';
    return { screen: SCREEN_PLAY };
  }
  if (name === 'powershot') {
    s.phase = PHASE_PLAY;
    s.clock = 83 * 60;
    s.scoreHome = 2;
    s.scoreAway = 1;
    s.momentum = 3;
    s.powerReady = true;
    s.stamina = 64;
    s.headline = 'POWER SHOT!';
    s.subline = "Lark 83' — the hat-trick strike";
    s.ticker = "83' — POWER SHOT! LARK HAS BEATEN THE METER AND THE KEEPER IS BEATEN TOO!";
    s.shotPose = 'dive';
    place(s, {
      // Okafor is well clear of the ball's flight; Kett holds the edge of
      // the box; Rell dives across his line toward the top corner.
      home: [[600, 560, 1], [1020, 600, 1], [360, 620, 1], [950, 728, 0], [250, 745, 0]],
      away: [[500, 492, 1], [830, 520, 1], [600, 450, 1], [450, 450, 1], [712, 430, 0]],
    });
    // The ball is already flying at the top corner, with a trail behind it.
    s.ball = {
      x: 668, y: 420, vx: 0, vy: 0, flying: true,
      trail: [
        { x: 640, y: 470, a: 0.7 }, { x: 622, y: 500, a: 0.5 },
        { x: 610, y: 528, a: 0.32 }, { x: 602, y: 552, a: 0.18 },
      ],
    };
    s.holder = 'loose';
    return { screen: SCREEN_PLAY };
  }
  if (name === 'fulltime') {
    s.phase = PHASE_OVER;
    s.clock = 90 * 60;
    s.scoreHome = 3;
    s.scoreAway = 1;
    s.momentum = 0;
    s.powerReady = false;
    s.stamina = 41;
    s.headline = '';
    s.subline = '';
    s.ticker = "FULL TIME — HARBOUR LIGHTS 3–1 EMBER ROVERS. LARK'S HAT-TRICK WINS THE GOLDEN HOUR CUP!";
    s.shotPose = 'idle';
    place(s, {
      home: [[560, 660, 0], [900, 620, 0], [420, 640, 0], [950, 728, 0], [250, 745, 0]],
      away: [[520, 520, 0], [780, 540, 0], [660, 470, 0], [480, 450, 0], [640, 406, 0]],
    });
    s.ball.x = 560;
    s.ball.y = 688;
    s.holder = 'home0';
    return { screen: SCREEN_OVER };
  }
  // Cover: kick-off at golden hour, Lark on the ball, the cup in front of him.
  s.phase = PHASE_TITLE;
  s.clock = 0;
  s.scoreHome = 0;
  s.scoreAway = 0;
  s.momentum = 0;
  s.powerReady = false;
  s.stamina = 100;
  s.headline = '';
  s.subline = '';
  s.ticker = 'KICK-OFF AT LANTERN BAY — the cup is ninety minutes away.';
  s.shotPose = 'run';
  place(s, {
    home: [[640, 640, 1], [900, 580, 1], [400, 590, 1], [950, 728, 0], [250, 745, 0]],
    away: [[520, 530, 1], [770, 520, 1], [650, 460, 1], [470, 440, 1], [640, 406, 0]],
  });
  s.ball.x = 654;
  s.ball.y = 670;
  s.holder = 'home0';
  return { screen: SCREEN_TITLE };
}
