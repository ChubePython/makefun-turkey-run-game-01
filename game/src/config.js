// Gobble Getaway — configuration: canvas size, palette, tuning, key bindings.
// One job: hold the numbers the rest of the game reads. Nothing here runs.
export const VIEW = { width: 1280, height: 720 };
export const STEP = 1 / 60;

export const WORLD = { width: 2400, height: 720, groundY: 600 };
export const GOAL_FARMYARD = 900; // metres of running to reach the kitchen
export const GOAL_KITCHEN = 700; // metres more to escape through the back door

export const TURKEY = {
  radius: 22,
  speed: 300,
  jumpSpeed: 640,
  gravity: 1500,
  dashSpeed: 620,
  dashTime: 0.22,
  dashCooldown: 0.8,
  jumpBuffer: 0.12,
};

export const FARMER = {
  radius: 26,
  chaseSpeed: 235,
  searchSpeed: 150,
  cornerSpeed: 315,
  kitchenBoost: 1.18,
  sightRange: 420,
  loseSightAfter: 1.6,
  searchTime: 3.0,
  catchRange: 34,
};

// Autumn palette: warm oranges, browns and harvest golds, one family of hues
// for the farmyard and a hotter, redder one for the kitchen.
export const PALETTE = {
  skyTop: '#f7b267',
  skyBottom: '#f4845f',
  skyTopKitchen: '#8d2f2f',
  skyBottomKitchen: '#5c1f1f',
  ground: '#7a4a21',
  groundTop: '#a9713a',
  grass: '#5d8a3c',
  grassDark: '#4a7029',
  barn: '#a63d2f',
  barnRoof: '#7d2d22',
  fence: '#8a5a2b',
  bale: '#d9a441',
  baleDark: '#b9822e',
  corn: '#ffd23f',
  cornHusk: '#5d8a3c',
  turkeyBody: '#6b4226',
  turkeyWing: '#54331d',
  turkeyHead: '#c98a5a',
  turkeyBeak: '#e8963c',
  turkeyWattle: '#d94f3d',
  turkeyTailA: '#c96f2e',
  turkeyTailB: '#8a5a2b',
  turkeyTailC: '#d9a441',
  farmerShirt: '#c0392b',
  farmerOveralls: '#2e5fa3',
  farmerSkin: '#e8b98a',
  farmerHat: '#d9a441',
  oven: '#3d3d3d',
  ovenDoor: '#222222',
  ovenFire: '#ff7b24',
  knifeBlade: '#d7dde3',
  knifeHandle: '#6b4226',
  hudBg: 'rgba(40, 20, 8, 0.72)',
  hudText: '#ffe9b8',
  accent: '#ffd23f',
  danger: '#ff5a3c',
};

// Keyboard: arrows or WASD to move, Space/W/Up to jump, Shift/X to dash,
// S/Down to hide behind a hay bale, Enter to start/restart, P to pause.
export const KEYS = {
  left: ['ArrowLeft', 'KeyA'],
  right: ['ArrowRight', 'KeyD'],
  jump: ['Space', 'ArrowUp', 'KeyW'],
  dash: ['ShiftLeft', 'ShiftRight', 'KeyX'],
  hide: ['ArrowDown', 'KeyS'],
  start: ['Enter'],
  pause: ['KeyP'],
};
