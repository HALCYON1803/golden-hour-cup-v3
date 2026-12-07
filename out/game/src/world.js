// The match itself: one clock, one rule, one ball. The world knows nothing
// about pixels — it moves players, counts passes, fires shots and ends the
// game — and the renderer paints whatever state it finds here.
import {
  STEP, MATCH_SECONDS, PASSES_FOR_POWER, POWER_SHOT_CHANCE, SQUAD_HOME, SQUAD_AWAY,
  PITCH, GOAL,
} from './config.js';
import { chance } from './random.js';

export const PHASE_TITLE = 'title';
export const PHASE_PLAY = 'play';
export const PHASE_OVER = 'over';

export const EVENT_GOAL_HOME = 1;
export const EVENT_GOAL_AWAY = 2;
export const EVENT_LOST_BALL = 4;
export const EVENT_OVER = 8;

/** Where each shirt starts, in canvas space, for a kick-off shape. */
function kickoffSpots() {
  return {
    home: [
      { x: 640, y: 640 }, // Lark 11, on the ball
      { x: 880, y: 590 }, // Diaz 10, right wing
      { x: 400, y: 590 }, // Mara 9, left wing
      { x: 950, y: 728 }, // Fenn 7, right half-space, clear of the buttons
      { x: 250, y: 745 }, // Brine 1, our keeper, deep left, clear of the buttons
    ],
    away: [
      { x: 500, y: 480 }, // Okafor 10, hunting — but not on top of the kick-off
      { x: 760, y: 520 }, // Voss 9
      { x: 640, y: 470 }, // Kett 8
      { x: 480, y: 430 }, // Solm 4
      { x: 640, y: 396 }, // Rell 1, in the goal
    ],
  };
}

export function createWorld(rnd) {
  const spots = kickoffSpots();
  const state = {
    phase: PHASE_TITLE,
    clock: 0, // game seconds, 0 .. 5400
    scoreHome: 0,
    scoreAway: 0,
    momentum: 0, // good passes since the ball was last lost, 0..3
    powerReady: false,
    stamina: 100,
    goldenGoal: false,
    ball: { x: 640, y: 668, vx: 0, vy: 0, flying: false, trail: [] },
    holder: 'home0', // 'home0'..'home4', 'away0'..'away4', or 'loose'
    gainedAt: 0, // match clock when the current carrier won the ball
    home: SQUAD_HOME.map((p, i) => ({ ...p, x: spots.home[i].x, y: spots.home[i].y, run: 0, face: -1 })),
    away: SQUAD_AWAY.map((p, i) => ({ ...p, x: spots.away[i].x, y: spots.away[i].y, run: 0, face: 1 })),
    stats: { shotsHome: 0, shotsAway: 0, passesHome: 0, passesAway: 0, savesHome: 0, savesAway: 0 },
    headline: '',
    subline: '',
    flash: 0, // seconds left on the GOAL! flash
    ticker: 'KICK-OFF AT LANTERN BAY — the cup is ninety minutes away.',
    passTarget: -1,
    moveX: 0,
    moveY: 0,
  };

  function reset() {
    const s = kickoffSpots();
    state.phase = PHASE_TITLE;
    state.clock = 0;
    state.scoreHome = 0;
    state.scoreAway = 0;
    state.momentum = 0;
    state.powerReady = false;
    state.stamina = 100;
    state.goldenGoal = false;
    state.ball = { x: 640, y: 668, vx: 0, vy: 0, flying: false, trail: [] };
    state.holder = 'home0';
    state.gainedAt = 0;
    state.home.forEach((p, i) => { p.x = s.home[i].x; p.y = s.home[i].y; p.run = 0; });
    state.away.forEach((p, i) => { p.x = s.away[i].x; p.y = s.away[i].y; p.run = 0; });
    state.stats = { shotsHome: 0, shotsAway: 0, passesHome: 0, passesAway: 0, savesHome: 0, savesAway: 0 };
    state.headline = '';
    state.subline = '';
    state.flash = 0;
    state.ticker = 'KICK-OFF AT LANTERN BAY — the cup is ninety minutes away.';
    state.passTarget = -1;
  }

  function clockText() {
    const total = Math.floor(state.clock / 60);
    const min = Math.min(90, Math.floor(total));
    const sec = Math.floor(state.clock % 60);
    const mm = String(min).padStart(2, '0');
    const ss = String(sec).padStart(2, '0');
    return state.goldenGoal ? `90:00+` : `${mm}:${ss}`;
  }

  function ballCarrier() {
    if (state.holder.startsWith('home')) return state.home[Number(state.holder.slice(4))];
    if (state.holder.startsWith('away')) return state.away[Number(state.holder.slice(4))];
    return null;
  }

  function loseBall(reason) {
    state.momentum = 0;
    state.powerReady = false;
    state.holder = 'loose';
    state.ticker = reason;
  }

  function afterKickoff() {
    const s = kickoffSpots();
    state.home.forEach((p, i) => { p.x = s.home[i].x; p.y = s.home[i].y; });
    state.away.forEach((p, i) => { p.x = s.away[i].x; p.y = s.away[i].y; });
    state.ball = { x: 640, y: 668, vx: 0, vy: 0, flying: false, trail: [] };
    state.holder = 'home0';
    state.gainedAt = state.clock;
  }

  /** A pass to the most open team-mate ahead of the carrier. */
  function pass() {
    if (state.phase !== PHASE_PLAY) return 0;
    const carrier = ballCarrier();
    if (!carrier || !state.holder.startsWith('home')) return 0;
    let best = -1;
    let bestScore = -Infinity;
    for (let i = 1; i < state.home.length - 1; i += 1) {
      // Never pass to yourself.
      if (state.holder === `home${i}`) continue;
      const mate = state.home[i];
      const ahead = (carrier.y - mate.y) * 0.6 + 40;
      let nearestFoe = Infinity;
      for (const foe of state.away) {
        const d = Math.hypot(foe.x - mate.x, foe.y - mate.y);
        if (d < nearestFoe) nearestFoe = d;
      }
      const score = ahead + nearestFoe;
      if (score > bestScore) { bestScore = score; best = i; }
    }
    if (best < 0) return 0;
    const mate = state.home[best];
    state.passTarget = best;
    state.ball.flying = true;
    state.ball.vx = (mate.x - state.ball.x) / 18;
    state.ball.vy = (mate.y - state.ball.y) / 18;
    state.ball.trail = [];
    state.holder = 'loose';
    state.stats.passesHome += 1;
    // A defender standing on the lane picks it off.
    let intercepted = false;
    for (const foe of state.away) {
      const midX = (state.ball.x + mate.x) / 2;
      const midY = (state.ball.y + mate.y) / 2;
      if (Math.hypot(foe.x - midX, foe.y - midY) < 46) { intercepted = true; break; }
    }
    if (intercepted) {
      loseBall('INTERCEPTED — Okafor reads it. Meter gone, win it back!');
      return EVENT_LOST_BALL;
    }
    state.momentum = Math.min(PASSES_FOR_POWER, state.momentum + 1);
    state.powerReady = state.momentum >= PASSES_FOR_POWER;
    state.holder = `home${best}`;
    state.gainedAt = state.clock;
    state.ball.x = mate.x;
    state.ball.y = mate.y + 26;
    state.ball.flying = false;
    state.ticker = state.powerReady
      ? 'THREE PASSES — THE METER IS FULL. NEXT SHOT IS A POWER SHOT!'
      : `PASS ${state.momentum} OF 3 — keep it moving, the meter is building.`;
    return 0;
  }

  /** A shot at the far goal. Power shots, from a full meter, almost always fly in. */
  function shoot() {
    if (state.phase !== PHASE_PLAY) return 0;
    const carrier = ballCarrier();
    if (!carrier || !state.holder.startsWith('home')) return 0;
    const dist = Math.hypot(state.ball.x - GOAL.cx, state.ball.y - GOAL.top);
    const power = state.powerReady;
    state.stats.shotsHome += 1;
    state.momentum = 0;
    state.powerReady = false;
    const hitChance = power ? POWER_SHOT_CHANCE : Math.max(0.12, 0.55 - dist / 1400);
    state.ball.flying = true;
    state.ball.trail = [];
    state.ball.vx = (GOAL.cx + (rnd() * 120 - 60) - state.ball.x) / 14;
    state.ball.vy = (GOAL.top + 18 - state.ball.y) / 14;
    state.holder = 'loose';
    if (chance(rnd, hitChance)) {
      state.scoreHome += 1;
      state.flash = 2.2;
      state.headline = power ? 'POWER SHOT!' : 'GOAL!';
      state.subline = power ? 'Lark — the hat-trick strike, unstoppable' : 'Lark finds the corner!';
      state.ticker = `GOAL — HARBOUR LIGHTS ${state.scoreHome}–${state.scoreAway} EMBER ROVERS. LANTERN BAY ERUPTS!`;
      afterKickoff();
      return EVENT_GOAL_HOME;
    }
    if (chance(rnd, 0.55)) {
      state.stats.savesAway += 1;
      state.ticker = 'SAVED — Rell gets a glove to it! Corner? No — play on.';
    } else {
      state.ticker = 'WIDE — inches past the post. The crowd groans as one.';
    }
    afterKickoff();
    return 0;
  }

  /** Dribble burst: quick feet past a marker, at the price of stamina. */
  function dribble() {
    if (state.phase !== PHASE_PLAY || state.stamina < 18) return 0;
    const carrier = ballCarrier();
    if (!carrier || !state.holder.startsWith('home')) return 0;
    state.stamina = Math.max(0, state.stamina - 18);
    carrier.run = 1;
    state.ticker = 'LARK SKIPS PAST HIS MAN — the burst costs legs, not the ball.';
    return 0;
  }

  function step(dt, moveX, moveY, actPass, actShoot, actDribble) {
    let events = 0;
    if (state.phase !== PHASE_PLAY) return events;
    state.clock += dt * 30; // one real second is thirty match seconds
    if (state.flash > 0) state.flash -= dt;
    if (state.clock >= MATCH_SECONDS && !state.goldenGoal) {
      if (state.scoreHome === state.scoreAway) {
        state.goldenGoal = true;
        state.clock = MATCH_SECONDS;
        state.ticker = 'FULL TIME WHISTLE HELD — 90:00, LEVEL. GOLDEN GOAL: NEXT GOAL WINS THE CUP!';
        state.headline = 'GOLDEN GOAL';
        state.subline = 'Next goal wins the cup';
      } else {
        state.phase = PHASE_OVER;
        return events | EVENT_OVER;
      }
    }

    const lark = state.home[0];
    const speed = (state.stamina > 25 ? 265 : 205) * (actDribble ? 1.55 : 1);
    if (state.holder === 'home0') {
      lark.x = Math.max(70, Math.min(1210, lark.x + moveX * speed * dt));
      lark.y = Math.max(PITCH.farTop + 26, Math.min(772, lark.y + moveY * speed * dt));
      lark.run = (moveX !== 0 || moveY !== 0) ? 1 : 0;
      lark.face = moveY < 0 ? -1 : 1;
      state.ball.x = lark.x + 14;
      state.ball.y = lark.y + 30;
      state.stamina = Math.max(0, state.stamina - dt * (actDribble ? 9 : 1.6));
      if (state.stamina <= 0) state.stamina = 0;
    } else {
      // Stamina comes back while a team-mate carries the ball.
      state.stamina = Math.min(100, state.stamina + dt * 4);
    }

    // Team-mates drift into space; the winger stays wide, the striker lurks.
    const t = state.clock;
    state.home[1].x = 880 + Math.sin(t / 900) * 46;
    state.home[1].y = 590 + Math.cos(t / 700) * 18;
    state.home[2].x = 400 + Math.cos(t / 800) * 40;
    state.home[2].y = 590 + Math.sin(t / 650) * 16;
    state.home[3].x = 950 + Math.sin(t / 1100) * 40;
    state.home[3].y = 724;

    // Ember press: the nearest Rover hunts the carrier, the rest hold shape.
    // A carrier gets a beat after winning the ball before the press arrives.
    const carrier = ballCarrier();
    if (carrier && state.clock - state.gainedAt > 45) {
      let hunter = state.away[0];
      let bestD = Infinity;
      for (const foe of state.away.slice(0, 4)) {
        const d = Math.hypot(foe.x - carrier.x, foe.y - carrier.y);
        if (d < bestD) { bestD = d; hunter = foe; }
      }
      const hx = carrier.x - hunter.x;
      const hy = carrier.y - hunter.y;
      const hd = Math.hypot(hx, hy) || 1;
      hunter.x += (hx / hd) * 150 * dt;
      hunter.y += (hy / hd) * 150 * dt;
      hunter.run = 1;
      if (bestD < 30 && state.holder.startsWith('home')) {
        loseBall('TACKLED — the Rovers win it back. Meter gone, press to win it!');
        events |= EVENT_LOST_BALL;
        // A loose ball is hunted back quickly; the Lights win it within a breath.
        state.holder = 'home3';
        state.gainedAt = state.clock;
        state.ball.x = state.home[3].x;
        state.ball.y = state.home[3].y + 26;
      }
    }

    // The keeper shuffles across his line, watching the ball.
    const keeper = state.away[4];
    keeper.x = GOAL.cx + Math.max(-62, Math.min(62, (state.ball.x - GOAL.cx) * 0.42));
    keeper.y = GOAL.top + 34;

    // Ember's own threat: every so often Okafor gets a look and tests our keeper.
    if (Math.floor(state.clock / 60) % 7 === 3 && Math.floor((state.clock - dt * 30) / 60) !== Math.floor(state.clock / 60)) {
      state.stats.shotsAway += 1;
      if (chance(rnd, 0.3)) {
        state.scoreAway += 1;
        state.ticker = `OKAFOR SCORES — the danger man strikes. ${state.scoreHome}–${state.scoreAway}.`;
        afterKickoff();
        events |= EVENT_GOAL_AWAY;
      } else {
        state.stats.savesHome += 1;
        state.ticker = 'OKAFOR SHOOTS — BRINE SAVES! The keeper keeps us level.';
      }
    }
    if (actPass) events |= pass();
    if (actShoot) events |= shoot();
    if (actDribble) dribble();
    return events;
  }

  return { state, reset, step, pass, shoot, dribble, clockText, ballCarrier };
}
