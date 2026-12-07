// Keyboard and mouse for Golden Hour Cup: WASD or arrows to move, X (or Z)
// to pass, Space to shoot, Shift to dribble, R to restart, P to pause. The three big
// buttons at the bottom are real buttons too — a click on one is the same
// action as its key, so the game plays with mouse alone as well.
export const ACTION_PASS = 1;
export const ACTION_SHOOT = 2;
export const ACTION_DRIBBLE = 4;
export const ACTION_CONFIRM = 8;
export const ACTION_PAUSE = 16;
export const ACTION_RESTART = 32;

export function createInput(canvas, buttonRects) {
  const keys = new Set();
  let actions = 0;
  let click = null;

  function code(e) {
    return e.code;
  }

  function onKeyDown(e) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    if (e.repeat) return;
    keys.add(e.code);
    if (e.code === 'KeyX' || e.code === 'KeyZ') actions |= ACTION_PASS;
    if (e.code === 'Space') actions |= ACTION_SHOOT;
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') actions |= ACTION_DRIBBLE;
    if (e.code === 'Enter') actions |= ACTION_CONFIRM;
    if (e.code === 'KeyP' || e.code === 'Escape') actions |= ACTION_PAUSE;
    if (e.code === 'KeyR') actions |= ACTION_RESTART;
  }

  function onKeyUp(e) {
    keys.delete(e.code);
  }

  function onPointer(e) {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 1280;
    const y = ((e.clientY - rect.top) / rect.height) * 800;
    click = { x, y };
    for (const b of buttonRects) {
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        actions |= b.action;
        click = null;
        break;
      }
    }
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointer);

  function direction() {
    let x = 0;
    let y = 0;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) x -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) x += 1;
    if (keys.has('KeyW') || keys.has('ArrowUp')) y -= 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) y += 1;
    if (x !== 0 && y !== 0) {
      x *= Math.SQRT1_2;
      y *= Math.SQRT1_2;
    }
    return { x, y };
  }

  function takeActions() {
    const out = actions;
    actions = 0;
    return out;
  }

  function takeClick() {
    const out = click;
    click = null;
    return out;
  }

  function dribbleHeld() {
    return keys.has('ShiftLeft') || keys.has('ShiftRight');
  }

  return { direction, takeActions, takeClick, dribbleHeld, code };
}
