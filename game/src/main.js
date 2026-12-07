// Boot and the one loop: read the input every frame, step the world in fixed
// 1/60 s slices, paint what is there. ?shot=cover|momentum|powershot|fulltime
// (with &seed=N) stages that scene instead of running the loop, paints it
// twice and sets window.__shotReady for a screenshot.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, PHASE_TITLE, PHASE_PLAY, PHASE_OVER, EVENT_OVER } from './world.js';
import { ACTION_CONFIRM, ACTION_PAUSE, ACTION_RESTART, ACTION_PASS, ACTION_SHOOT, ACTION_DRIBBLE, createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
// A handle for play-testing and for anyone poking at the match from the console.
window.__world = world;
const renderer = createRenderer(canvas);
renderer.resize();
window.addEventListener('resize', () => renderer.resize());

// The three on-screen buttons, in canvas space, for mouse play.
const BUTTONS = [
  { x: 445, y: 700, w: 120, h: 62, action: ACTION_PASS },
  { x: 575, y: 700, w: 120, h: 62, action: ACTION_SHOOT },
  { x: 705, y: 700, w: 120, h: 62, action: ACTION_DRIBBLE },
];

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  let time = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, world.clockText(), time);
    painted += 1;
    time += 1 / 30;
    if (painted < 3) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, BUTTONS);
  let screen = SCREEN_TITLE;
  let accumulator = 0;
  let last = performance.now();
  let elapsed = 0;
  // A press is latched until a fixed step actually spends it: at high
  // frame rates a frame can pass with no step at all, and a press taken
  // in that frame would otherwise vanish.
  let pendingPass = false;
  let pendingShoot = false;

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    world.state.phase = PHASE_PLAY;
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Playing. Three passes fill the meter. Lark 11 is you.');
  }

  function endGame() {
    screen = SCREEN_OVER;
    announce(`Full time. Harbour Lights ${world.state.scoreHome}, Ember Rovers ${world.state.scoreAway}.`);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    elapsed += dt;
    const actions = input.takeActions();
    if (actions & ACTION_RESTART) {
      startGame();
    } else if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_OVER)) {
      startGame();
    } else if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    } else if (actions & (ACTION_PAUSE | ACTION_CONFIRM) && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Playing.');
    }
    // A click on a button is an action; a click anywhere else starts the game.
    const click = input.takeClick();
    if (click && (screen === SCREEN_TITLE || screen === SCREEN_OVER)) startGame();
    if (screen === SCREEN_PLAY) {
      const dir = input.direction();
      accumulator += dt;
      // A press is one action, not one per fixed step: spend it on the
      // first step of this frame, or one key would pass twice.
      pendingPass = pendingPass || Boolean(actions & ACTION_PASS);
      pendingShoot = pendingShoot || Boolean(actions & ACTION_SHOOT);
      while (accumulator >= STEP) {
        const events = world.step(
          STEP, dir.x, dir.y,
          pendingPass,
          pendingShoot,
          input.dribbleHeld(),
        );
        pendingPass = false;
        pendingShoot = false;
        accumulator -= STEP;
        if (events & EVENT_OVER) {
          endGame();
          break;
        }
      }
    } else {
      accumulator = 0;
    }
    const drawScreen = screen === SCREEN_TITLE ? SCREEN_TITLE : screen === SCREEN_OVER ? SCREEN_OVER : screen === SCREEN_PAUSED ? SCREEN_PAUSED : SCREEN_PLAY;
    renderer.draw(world.state, drawScreen, world.clockText(), elapsed);
  }

  announce('Golden Hour Cup. Press Enter or click to kick off. You are J. Lark, number 11.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
