// ===== CONSTANTS & CONFIG =====
export const TILE_SIZE = 32;
export const CHUNK_SIZE = 16;
export const CANVAS_WIDTH = 960;
export const CANVAS_HEIGHT = 640;
export const PLAYER_SPEED = 3;
export const ENEMY_SPEED = 1.5;
export const ATTACK_RANGE = 40;
export const AGGRO_RANGE = 200;
export const NETWORK_UPDATE_RATE = 100; // ms

// ===== GAME DATA =====
export const CLASSES = {
  warrior: {
    name: 'Warrior',
    hp: 120,
    mp: 30,
    stats: { str: 8, dex: 5, int: 3, vit: 8, luk: 4 },
    skills: ['slash', 'shield_bash', 'battle_cry', 'whirlwind']
  },
  mage: {
    name: 'Mage',
    hp: 80,
    mp: 100,
    stats: { str: 3, dex: 5, int: 10, vit: 4, luk: 6 },
    skills: ['fireball', 'ice_shard', 'lightning', 'heal']
  },
  ranger: {
    name: 'Ranger',
    hp: 100,
    mp: 50,
    stats: { str: 6, dex: 10, int: 5, vit: 5, luk: 6 },
    skills: ['arrow_shot', 'rapid_fire', 'trap', 'eagle_eye']
  },
  cleric: {
    name: 'Cleric',
    hp: 100,
    mp: 80,
    stats: { str: 4, dex: 5, int: 8, vit: 7, luk: 4 },
    skills: ['heal', 'shield', 'smite', 'resurrect']
  }
};

export const SKILLS = {
  slash: { name: 'Slash', damage: 20, cooldown: 1000, mp: 0, range: 40, emoji: '⚔️' },
  shield_bash: { name: 'Shield Bash', damage: 15, cooldown: 3000, mp: 10, range: 40, emoji: '🛡️' },
  battle_cry: { name: 'Battle Cry', damage: 0, cooldown: 8000, mp: 15, range: 0, emoji: '📢' },
  whirlwind: { name: 'Whirlwind', damage: 30, cooldown: 5000, mp: 20, range: 60, emoji: '🌪️' },
  fireball: { name: 'Fireball', damage: 35, cooldown: 2000, mp: 15, range: 200, emoji: '🔥' },
  ice_shard: { name: 'Ice Shard', damage: 25, cooldown: 1500, mp: 12, range: 180, emoji: '❄️' },
  lightning: { name: 'Lightning', damage: 40, cooldown: 3000, mp: 20, range: 220, emoji: '⚡' },
  heal: { name: 'Heal', damage: -30, cooldown: 4000, mp: 25, range: 150, emoji: '💚' },
  arrow_shot: { name: 'Arrow Shot', damage: 22, cooldown: 800, mp: 5, range: 250, emoji: '🏹' },
  rapid_fire: { name: 'Rapid Fire', damage: 15, cooldown: 2000, mp: 15, range: 220, emoji: '🎯' },
  trap: { name: 'Trap', damage: 20, cooldown: 5000, mp: 10, range: 50, emoji: '🪤' },
  eagle_eye: { name: 'Eagle Eye', damage: 0, cooldown: 10000, mp: 20, range: 0, emoji: '🦅' },
  shield: { name: 'Shield', damage: 0, cooldown: 6000, mp: 20, range: 150, emoji: '✨' },
  smite: { name: 'Smite', damage: 28, cooldown: 2500, mp: 18, range: 160, emoji: '⚡' },
  resurrect: { name: 'Resurrect', damage: 0, cooldown: 30000, mp: 50, range: 100, emoji: '✝️' }
};

export const ENEMIES = {
  slime: { name: 'Slime', hp: 30, damage: 5, exp: 10, gold: 5, speed: 0.8, emoji: '🟢', color: '#4caf50' },
  goblin: { name: 'Goblin', hp: 50, damage: 10, exp: 20, gold: 10, speed: 1.2, emoji: '👹', color: '#8b4513' },
  wolf: { name: 'Wolf', hp: 45, damage: 12, exp: 18, gold: 8, speed: 1.8, emoji: '🐺', color: '#666' },
  skeleton: { name: 'Skeleton', hp: 60, damage: 15, exp: 30, gold: 15, speed: 1.0, emoji: '💀', color: '#ddd' },
  orc: { name: 'Orc', hp: 100, damage: 20, exp: 50, gold: 25, speed: 0.9, emoji: '👺', color: '#2e7d32' },
  dragon: { name: 'Dragon', hp: 500, damage: 50, exp: 500, gold: 200, speed: 0.5, emoji: '🐉', color: '#d32f2f' }
};

export const BIOMES = {
  grassland: { tile: '🟩', enemies: ['slime', 'wolf'], color: '#7cb342' },
  forest: { tile: '🌲', enemies: ['goblin', 'wolf'], color: '#558b2f' },
  desert: { tile: '🟨', enemies: ['skeleton', 'goblin'], color: '#fdd835' },
  mountains: { tile: '⛰️', enemies: ['orc', 'skeleton'], color: '#78909c' },
  dungeon: { tile: '🟫', enemies: ['orc', 'skeleton', 'dragon'], color: '#424242' }
};