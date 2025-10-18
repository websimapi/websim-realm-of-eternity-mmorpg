// ===== GAME STATE =====
export const STATE = {
  player: null,
  enemies: [],
  otherPlayers: {},
  chunks: {},
  camera: { x: 0, y: 0 },
  input: { w: false, a: false, s: false, d: false },
  cooldowns: {},
  lastNetworkUpdate: 0,
  loadingProgress: 0,
  selectedClass: null,
  playerName: ''
};

