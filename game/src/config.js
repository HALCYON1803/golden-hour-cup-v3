// Golden Hour Cup — the fixed facts of the match. One cup final, one rule, one
// clock: everything on screen, in every shot, is read from here, so the four
// screenshots can never disagree with each other about the score or the story.
export const VIEW_W = 1280;
export const VIEW_H = 800;
export const STEP = 1 / 60;
export const MATCH_SECONDS = 90 * 60;
export const GOLDEN_GOAL_MIN = 90;

export const CUP = 'GOLDEN HOUR CUP';
export const ARENA = 'LANTERN BAY ARENA';
export const HOME = { code: 'HAR', name: 'HARBOUR LIGHTS', short: 'Harbour Lights' };
export const AWAY = { code: 'EMB', name: 'EMBER ROVERS', short: 'Ember Rovers' };

// The one rule: three good passes fill the meter, and the next shot is a
// power shot. Lose the ball and the meter empties.
export const PASSES_FOR_POWER = 3;
// A power shot from a full meter almost always flies in; an ordinary shot
// from distance is a hope, not a plan.
export const POWER_SHOT_CHANCE = 0.86;

// The story of the final, minute by minute. The staged screenshots and the
// full-time card both read this table, never a second copy.
export const TIMELINE = [
  { min: 9, text: "9'  LARK 11 — curls it in off the far post", side: 'home' },
  { min: 14, text: "14'  OKAFOR 10 — Ember's danger man answers", side: 'away' },
  { min: 78, text: "78'  LARK 11 — heads home the Diaz cross", side: 'home' },
  { min: 83, text: "83'  LARK 11 — POWER SHOT, hat-trick sealed", side: 'home' },
];

export const FINAL_STATS = {
  shots: [13, 10],
  passes: [15, 17],
  possession: [50, 50],
  saves: [9, 10],
  crowd: 100,
};

// The eleven names the crowd chants. Lark is you; Okafor is the man to stop.
export const SQUAD_HOME = [
  { name: 'LARK', num: 11, role: 'YOU · STRIKER' },
  { name: 'DIAZ', num: 10, role: 'WINGER' },
  { name: 'MARA', num: 9, role: 'STRIKER' },
  { name: 'FENN', num: 7, role: 'MIDFIELD' },
  { name: 'BRINE', num: 1, role: 'KEEPER' },
];
export const SQUAD_AWAY = [
  { name: 'OKAFOR', num: 10, role: 'DANGER MAN' },
  { name: 'VOSS', num: 9, role: 'STRIKER' },
  { name: 'KETT', num: 8, role: 'MIDFIELD' },
  { name: 'SOLM', num: 4, role: 'DEFENDER' },
  { name: 'RELL', num: 1, role: 'KEEPER' },
];

export const KIT_HOME = { shirt: '#ffd23e', shirtDark: '#d9a400', shorts: '#16264d', socks: '#ffd23e', skin: '#f2c79b', hair: '#2b1d12' };
export const KIT_AWAY = { shirt: '#ff5a3c', shirtDark: '#c22e14', shorts: '#1c1c22', socks: '#ff5a3c', skin: '#8a5a34', hair: '#14100c' };
export const KIT_KEEPER = { shirt: '#37e0a0', shirtDark: '#0f9d63', shorts: '#10231c', socks: '#37e0a0', skin: '#f2c79b', hair: '#3a2415' };

// Where the far goal sits on the canvas, and the pitch trapezoid.
export const GOAL = { cx: 640, top: 372, w: 210, h: 74 };
export const PITCH = { farTop: 366, farLeft: 296, farRight: 984, nearBottom: 800, nearLeft: -40, nearRight: 1320 };
