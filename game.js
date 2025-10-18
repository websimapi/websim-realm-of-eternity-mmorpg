// ===== CONSTANTS & CONFIG =====
const TILE_SIZE = 32;
const CHUNK_SIZE = 16;
const CANVAS_WIDTH = 960;
const CANVAS_HEIGHT = 640;
const PLAYER_SPEED = 3;
const ENEMY_SPEED = 1.5;
const ATTACK_RANGE = 40;
const AGGRO_RANGE = 200;
const NETWORK_UPDATE_RATE = 100; // ms

// ===== GAME DATA =====
const CLASSES = {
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

const SKILLS = {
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

const ENEMIES = {
  slime: { name: 'Slime', hp: 30, damage: 5, exp: 10, gold: 5, speed: 0.8, emoji: '🟢', color: '#4caf50' },
  goblin: { name: 'Goblin', hp: 50, damage: 10, exp: 20, gold: 10, speed: 1.2, emoji: '👹', color: '#8b4513' },
  wolf: { name: 'Wolf', hp: 45, damage: 12, exp: 18, gold: 8, speed: 1.8, emoji: '🐺', color: '#666' },
  skeleton: { name: 'Skeleton', hp: 60, damage: 15, exp: 30, gold: 15, speed: 1.0, emoji: '💀', color: '#ddd' },
  orc: { name: 'Orc', hp: 100, damage: 20, exp: 50, gold: 25, speed: 0.9, emoji: '👺', color: '#2e7d32' },
  dragon: { name: 'Dragon', hp: 500, damage: 50, exp: 500, gold: 200, speed: 0.5, emoji: '🐉', color: '#d32f2f' }
};

const BIOMES = {
  grassland: { tile: '🟩', enemies: ['slime', 'wolf'], color: '#7cb342' },
  forest: { tile: '🌲', enemies: ['goblin', 'wolf'], color: '#558b2f' },
  desert: { tile: '🟨', enemies: ['skeleton', 'goblin'], color: '#fdd835' },
  mountains: { tile: '⛰️', enemies: ['orc', 'skeleton'], color: '#78909c' },
  dungeon: { tile: '🟫', enemies: ['orc', 'skeleton', 'dragon'], color: '#424242' }
};

// ===== UTILITY FUNCTIONS =====
function random(seed) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

function distance(x1, y1, x2, y2) {
  return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
}

function lerp(start, end, t) {
  return start + (end - start) * t;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function generateId() {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// ===== GAME STATE =====
const STATE = {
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

// ===== DATABASE & NETWORK =====
const room = new WebsimSocket();

async function savePlayer() {
  if (!STATE.player) return;
  const saveData = {
    name: STATE.player.name,
    class: STATE.player.class,
    level: STATE.player.level,
    exp: STATE.player.exp,
    x: STATE.player.x,
    y: STATE.player.y,
    hp: STATE.player.hp,
    maxHp: STATE.player.maxHp,
    mp: STATE.player.mp,
    maxMp: STATE.player.maxMp,
    gold: STATE.player.gold,
    stats: STATE.player.stats,
    inventory: STATE.player.inventory,
    hotbar: STATE.player.hotbar
  };
  await room.collection('player_save').create(saveData);
}

async function loadPlayer() {
  try {
    const saves = room.collection('player_save').getList();
    if (saves && saves.length > 0) {
      return saves[saves.length - 1]; // Get most recent save
    }
  } catch (e) {
    console.log('No save found, creating new character');
  }
  return null;
}

// ===== WORLD GENERATION =====
function getChunkKey(chunkX, chunkY) {
  return `${chunkX},${chunkY}`;
}

function generateChunk(chunkX, chunkY) {
  const seed = chunkX * 1000 + chunkY;
  const biomeRand = random(seed);
  let biome = 'grassland';
  
  if (biomeRand < 0.2) biome = 'forest';
  else if (biomeRand < 0.35) biome = 'desert';
  else if (biomeRand < 0.45) biome = 'mountains';
  else if (biomeRand < 0.5) biome = 'dungeon';
  
  const chunk = {
    x: chunkX,
    y: chunkY,
    biome,
    tiles: [],
    enemies: []
  };
  
  // Generate tiles
  for (let y = 0; y < CHUNK_SIZE; y++) {
    chunk.tiles[y] = [];
    for (let x = 0; x < CHUNK_SIZE; x++) {
      chunk.tiles[y][x] = BIOMES[biome].tile;
    }
  }
  
  // Spawn enemies
  const enemyTypes = BIOMES[biome].enemies;
  const enemyCount = Math.floor(random(seed + 100) * 5) + 2;
  
  for (let i = 0; i < enemyCount; i++) {
    const enemyType = enemyTypes[Math.floor(random(seed + i * 10) * enemyTypes.length)];
    const enemyData = ENEMIES[enemyType];
    const worldX = chunkX * CHUNK_SIZE * TILE_SIZE + random(seed + i * 20) * CHUNK_SIZE * TILE_SIZE;
    const worldY = chunkY * CHUNK_SIZE * TILE_SIZE + random(seed + i * 30) * CHUNK_SIZE * TILE_SIZE;
    
    chunk.enemies.push({
      id: generateId(),
      type: enemyType,
      x: worldX,
      y: worldY,
      hp: enemyData.hp,
      maxHp: enemyData.hp,
      state: 'idle',
      targetId: null,
      spawnX: worldX,
      spawnY: worldY,
      lastAttack: 0
    });
  }
  
  return chunk;
}

function loadChunksAroundPlayer() {
  const playerChunkX = Math.floor(STATE.player.x / (CHUNK_SIZE * TILE_SIZE));
  const playerChunkY = Math.floor(STATE.player.y / (CHUNK_SIZE * TILE_SIZE));
  
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      const chunkX = playerChunkX + dx;
      const chunkY = playerChunkY + dy;
      const key = getChunkKey(chunkX, chunkY);
      
      if (!STATE.chunks[key]) {
        STATE.chunks[key] = generateChunk(chunkX, chunkY);
      }
    }
  }
  
  // Add enemies from loaded chunks to STATE.enemies
  STATE.enemies = [];
  for (const key in STATE.chunks) {
    STATE.enemies.push(...STATE.chunks[key].enemies);
  }
}

// ===== ENTITY SYSTEM =====
function createPlayer(classType, name, savedData = null) {
  const classData = CLASSES[classType];
  
  if (savedData) {
    return {
      ...savedData,
      vx: 0,
      vy: 0,
      animation: 'idle',
      direction: 'down'
    };
  }
  
  return {
    id: generateId(),
    name: name,
    class: classType,
    level: 1,
    exp: 0,
    x: 100,
    y: 100,
    vx: 0,
    vy: 0,
    hp: classData.hp,
    maxHp: classData.hp,
    mp: classData.mp,
    maxMp: classData.mp,
    stats: { ...classData.stats },
    gold: 0,
    inventory: new Array(24).fill(null),
    hotbar: classData.skills.map((skill, i) => ({ type: 'skill', id: skill })),
    animation: 'idle',
    direction: 'down'
  };
}

function updatePlayer(dt) {
  if (!STATE.player) return;
  
  const p = STATE.player;
  let moving = false;
  
  // Movement
  if (STATE.input.w) { p.vy = -PLAYER_SPEED; moving = true; p.direction = 'up'; }
  if (STATE.input.s) { p.vy = PLAYER_SPEED; moving = true; p.direction = 'down'; }
  if (STATE.input.a) { p.vx = -PLAYER_SPEED; moving = true; p.direction = 'left'; }
  if (STATE.input.d) { p.vx = PLAYER_SPEED; moving = true; p.direction = 'right'; }
  
  if (!STATE.input.w && !STATE.input.s) p.vy = 0;
  if (!STATE.input.a && !STATE.input.d) p.vx = 0;
  
  p.animation = moving ? 'walk' : 'idle';
  
  p.x += p.vx;
  p.y += p.vy;
  
  // Keep HP/MP in bounds
  p.hp = clamp(p.hp, 0, p.maxHp);
  p.mp = clamp(p.mp, 0, p.maxMp);
  
  // Check for level up
  const expNeeded = p.level * p.level * 100;
  if (p.exp >= expNeeded) {
    p.level++;
    p.exp -= expNeeded;
    p.maxHp += 10;
    p.hp = p.maxHp;
    p.maxMp += 5;
    p.mp = p.maxMp;
    addChatMessage(`Level Up! You are now level ${p.level}`, 'system');
    savePlayer();
  }
  
  // Camera follow
  STATE.camera.x = lerp(STATE.camera.x, p.x - CANVAS_WIDTH / 2, 0.1);
  STATE.camera.y = lerp(STATE.camera.y, p.y - CANVAS_HEIGHT / 2, 0.1);
}

function updateEnemies(dt) {
  for (const enemy of STATE.enemies) {
    if (enemy.hp <= 0) {
      enemy.state = 'dead';
      continue;
    }
    
    const distToPlayer = distance(enemy.x, enemy.y, STATE.player.x, STATE.player.y);
    
    // State machine
    if (enemy.state === 'idle') {
      if (distToPlayer < AGGRO_RANGE) {
        enemy.state = 'chase';
        enemy.targetId = STATE.player.id;
      }
    } else if (enemy.state === 'chase') {
      if (distToPlayer > AGGRO_RANGE * 2) {
        enemy.state = 'return';
        enemy.targetId = null;
      } else if (distToPlayer < ATTACK_RANGE) {
        enemy.state = 'attack';
      } else {
        // Move towards player
        const dx = STATE.player.x - enemy.x;
        const dy = STATE.player.y - enemy.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > 0) {
          const enemyData = ENEMIES[enemy.type];
          enemy.x += (dx / dist) * enemyData.speed;
          enemy.y += (dy / dist) * enemyData.speed;
        }
      }
    } else if (enemy.state === 'attack') {
      if (distToPlayer > ATTACK_RANGE) {
        enemy.state = 'chase';
      } else {
        // Attack player
        const now = Date.now();
        if (now - enemy.lastAttack > 1500) {
          const enemyData = ENEMIES[enemy.type];
          STATE.player.hp -= enemyData.damage;
          showDamageNumber(STATE.player.x, STATE.player.y, enemyData.damage, '#ff4444');
          enemy.lastAttack = now;
          
          if (STATE.player.hp <= 0) {
            handlePlayerDeath();
          }
        }
      }
    } else if (enemy.state === 'return') {
      const distToSpawn = distance(enemy.x, enemy.y, enemy.spawnX, enemy.spawnY);
      if (distToSpawn < 5) {
        enemy.state = 'idle';
        enemy.hp = enemy.maxHp; // Heal when returning
      } else {
        const dx = enemy.spawnX - enemy.x;
        const dy = enemy.spawnY - enemy.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > 0) {
          const enemyData = ENEMIES[enemy.type];
          enemy.x += (dx / dist) * enemyData.speed;
          enemy.y += (dy / dist) * enemyData.speed;
        }
      }
    }
  }
  
  // Remove dead enemies after delay
  STATE.enemies = STATE.enemies.filter(e => e.state !== 'dead' || Date.now() - (e.deathTime || 0) < 2000);
}

function handlePlayerDeath() {
  addChatMessage('You died! Respawning...', 'system');
  STATE.player.hp = STATE.player.maxHp;
  STATE.player.mp = STATE.player.maxMp;
  STATE.player.x = 100;
  STATE.player.y = 100;
}

// ===== COMBAT SYSTEM =====
function useSkill(skillId) {
  const skill = SKILLS[skillId];
  if (!skill) return;
  
  const now = Date.now();
  if (STATE.cooldowns[skillId] && now < STATE.cooldowns[skillId]) {
    return; // On cooldown
  }
  
  if (STATE.player.mp < skill.mp) {
    addChatMessage('Not enough MP!', 'system');
    return;
  }
  
  STATE.player.mp -= skill.mp;
  STATE.cooldowns[skillId] = now + skill.cooldown;
  
  // Find nearest enemy in range
  let target = null;
  let minDist = Infinity;
  
  for (const enemy of STATE.enemies) {
    if (enemy.hp <= 0) continue;
    const dist = distance(STATE.player.x, STATE.player.y, enemy.x, enemy.y);
    if (dist < skill.range && dist < minDist) {
      minDist = dist;
      target = enemy;
    }
  }
  
  if (target && skill.damage > 0) {
    const damage = skill.damage + Math.floor(STATE.player.stats.str * 0.5) - Math.floor(random(now) * 10);
    target.hp -= damage;
    showDamageNumber(target.x, target.y, damage, '#ffff00');
    
    if (target.hp <= 0) {
      handleEnemyDeath(target);
    }
  } else if (skill.damage < 0) {
    // Healing
    STATE.player.hp = Math.min(STATE.player.maxHp, STATE.player.hp - skill.damage);
    showDamageNumber(STATE.player.x, STATE.player.y, -skill.damage, '#00ff00');
  }
  
  addChatMessage(`Used ${skill.name}!`, 'system');
}

function handleEnemyDeath(enemy) {
  const enemyData = ENEMIES[enemy.type];
  STATE.player.exp += enemyData.exp;
  STATE.player.gold += enemyData.gold;
  
  addChatMessage(`Defeated ${enemyData.name}! +${enemyData.exp} EXP, +${enemyData.gold} Gold`, 'system');
  
  enemy.deathTime = Date.now();
  updateUI();
}

function showDamageNumber(x, y, damage, color) {
  const elem = document.createElement('div');
  elem.className = 'damage-number';
  elem.textContent = Math.round(damage);
  elem.style.color = color;
  elem.style.left = (x - STATE.camera.x) + 'px';
  elem.style.top = (y - STATE.camera.y - 20) + 'px';
  document.getElementById('game-container').appendChild(elem);
  
  setTimeout(() => elem.remove(), 1000);
}

// ===== RENDERING =====
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

function render() {
  ctx.fillStyle = '#2c5f2d';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  
  const startChunkX = Math.floor(STATE.camera.x / (CHUNK_SIZE * TILE_SIZE)) - 1;
  const startChunkY = Math.floor(STATE.camera.y / (CHUNK_SIZE * TILE_SIZE)) - 1;
  const endChunkX = startChunkX + Math.ceil(CANVAS_WIDTH / (CHUNK_SIZE * TILE_SIZE)) + 2;
  const endChunkY = startChunkY + Math.ceil(CANVAS_HEIGHT / (CHUNK_SIZE * TILE_SIZE)) + 2;
  
  // Render chunks
  for (let cy = startChunkY; cy < endChunkY; cy++) {
    for (let cx = startChunkX; cx < endChunkX; cx++) {
      const key = getChunkKey(cx, cy);
      const chunk = STATE.chunks[key];
      if (!chunk) continue;
      
      const biome = BIOMES[chunk.biome];
      ctx.fillStyle = biome.color;
      
      for (let y = 0; y < CHUNK_SIZE; y++) {
        for (let x = 0; x < CHUNK_SIZE; x++) {
          const worldX = cx * CHUNK_SIZE * TILE_SIZE + x * TILE_SIZE;
          const worldY = cy * CHUNK_SIZE * TILE_SIZE + y * TILE_SIZE;
          const screenX = worldX - STATE.camera.x;
          const screenY = worldY - STATE.camera.y;
          
          ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
          
          // Grid lines
          ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
          ctx.strokeRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
        }
      }
    }
  }
  
  // Render entities (enemies, players)
  const entities = [
    ...STATE.enemies.filter(e => e.hp > 0),
    ...Object.values(STATE.otherPlayers),
    STATE.player
  ].filter(e => e);
  
  entities.sort((a, b) => a.y - b.y);
  
  for (const entity of entities) {
    const screenX = entity.x - STATE.camera.x;
    const screenY = entity.y - STATE.camera.y;
    
    // Skip if off-screen
    if (screenX < -50 || screenX > CANVAS_WIDTH + 50 || screenY < -50 || screenY > CANVAS_HEIGHT + 50) {
      continue;
    }
    
    if (entity.type) {
      // Enemy
      const enemyData = ENEMIES[entity.type];
      ctx.fillStyle = enemyData.color;
      ctx.fillRect(screenX - 16, screenY - 16, 32, 32);
      ctx.font = '20px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(enemyData.emoji, screenX, screenY + 5);
      
      // HP bar
      const hpWidth = 32;
      const hpHeight = 4;
      const hpPercent = entity.hp / entity.maxHp;
      ctx.fillStyle = '#333';
      ctx.fillRect(screenX - hpWidth/2, screenY - 25, hpWidth, hpHeight);
      ctx.fillStyle = hpPercent > 0.5 ? '#4caf50' : hpPercent > 0.25 ? '#ff9800' : '#f44336';
      ctx.fillRect(screenX - hpWidth/2, screenY - 25, hpWidth * hpPercent, hpHeight);
    } else {
      // Player
      const isCurrentPlayer = entity.id === STATE.player.id;
      ctx.fillStyle = isCurrentPlayer ? '#2196f3' : '#9c27b0';
      ctx.fillRect(screenX - 16, screenY - 16, 32, 32);
      
      // Class emoji
      const classEmojis = { warrior: '⚔️', mage: '🔮', ranger: '🏹', cleric: '✨' };
      ctx.font = '24px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(classEmojis[entity.class] || '👤', screenX, screenY + 5);
      
      // Name
      ctx.font = '10px Arial';
      ctx.fillStyle = isCurrentPlayer ? '#ffd700' : '#fff';
      ctx.fillText(entity.name, screenX, screenY - 20);
    }
  }
}

// ===== UI SYSTEM =====
function updateUI() {
  if (!STATE.player) return;
  
  const p = STATE.player;
  
  // Character info
  document.getElementById('character-info').textContent = 
    `Level ${p.level} ${CLASSES[p.class].name}`;
  
  // HP bar
  const hpPercent = (p.hp / p.maxHp) * 100;
  document.getElementById('hp-bar').style.width = hpPercent + '%';
  document.getElementById('hp-text').textContent = `${Math.round(p.hp)}/${p.maxHp}`;
  document.getElementById('hp-bar-text').textContent = `${Math.round(p.hp)}/${p.maxHp}`;
  
  // MP bar
  const mpPercent = (p.mp / p.maxMp) * 100;
  document.getElementById('mp-bar').style.width = mpPercent + '%';
  document.getElementById('mp-text').textContent = `${Math.round(p.mp)}/${p.maxMp}`;
  document.getElementById('mp-bar-text').textContent = `${Math.round(p.mp)}/${p.maxMp}`;
  
  // EXP bar
  const expNeeded = p.level * p.level * 100;
  const expPercent = (p.exp / expNeeded) * 100;
  document.getElementById('exp-bar').style.width = expPercent + '%';
  document.getElementById('exp-text').textContent = `${p.exp}/${expNeeded}`;
  document.getElementById('exp-bar-text').textContent = `${p.exp}/${expNeeded}`;
  
  // Gold
  document.getElementById('gold-display').textContent = `💰 ${p.gold} Gold`;
  
  // Hotbar skills
  p.hotbar.forEach((slot, i) => {
    if (slot && slot.type === 'skill') {
      const skill = SKILLS[slot.id];
      const hotbarSlot = document.querySelector(`[data-slot="${i}"]`);
      if (skill && hotbarSlot) {
        const emojiElem = hotbarSlot.querySelector('.skill-emoji');
        if (emojiElem) {
          emojiElem.textContent = skill.emoji;
        }
        
        // Cooldown overlay
        const now = Date.now();
        if (STATE.cooldowns[slot.id] && now < STATE.cooldowns[slot.id]) {
          const remaining = STATE.cooldowns[slot.id] - now;
          const percent = (remaining / skill.cooldown) * 100;
          hotbarSlot.style.setProperty('--cooldown-percent', percent + '%');
          hotbarSlot.classList.add('on-cooldown');
        } else {
          hotbarSlot.classList.remove('on-cooldown');
        }
      }
    }
  });
}

// ===== CHAT SYSTEM =====
function addChatMessage(message, type = 'player') {
  const messagesDiv = document.getElementById('chat-messages');
  const msgElem = document.createElement('div');
  msgElem.className = `chat-message ${type}`;
  msgElem.textContent = message;
  messagesDiv.appendChild(msgElem);
  messagesDiv.scrollTop = messagesDiv.scrollHeight;
  
  // Keep only last 50 messages
  while (messagesDiv.children.length > 50) {
    messagesDiv.removeChild(messagesDiv.firstChild);
  }
}

// ===== MULTIPLAYER SYNC =====
async function initMultiplayer() {
  await room.initialize();
  
  // Subscribe to other players
  room.subscribePresence((presence) => {
    STATE.otherPlayers = {};
    for (const clientId in presence) {
      if (clientId !== room.clientId) {
        STATE.otherPlayers[clientId] = presence[clientId];
      }
    }
  });
  
  // Handle chat messages
  room.onmessage = (event) => {
    if (event.data.type === 'chat') {
      addChatMessage(`${event.data.username}: ${event.data.message}`, 'player');
    }
  };
}

function syncPlayerPosition() {
  if (!STATE.player) return;
  
  const now = Date.now();
  if (now - STATE.lastNetworkUpdate < NETWORK_UPDATE_RATE) return;
  
  room.updatePresence({
    id: STATE.player.id,
    name: STATE.player.name,
    class: STATE.player.class,
    level: STATE.player.level,
    x: STATE.player.x,
    y: STATE.player.y,
    hp: STATE.player.hp,
    maxHp: STATE.player.maxHp,
    animation: STATE.player.animation,
    direction: STATE.player.direction
  });
  
  STATE.lastNetworkUpdate = now;
}

// ===== INPUT HANDLING =====
function setupInput() {
  document.addEventListener('keydown', (e) => {
    if (e.key === 'w' || e.key === 'W') STATE.input.w = true;
    if (e.key === 's' || e.key === 'S') STATE.input.s = true;
    if (e.key === 'a' || e.key === 'A') STATE.input.a = true;
    if (e.key === 'd' || e.key === 'D') STATE.input.d = true;
    
    // Skills 1-8
    if (e.key >= '1' && e.key <= '8') {
      const index = parseInt(e.key) - 1;
      const slot = STATE.player.hotbar[index];
      if (slot && slot.type === 'skill') {
        useSkill(slot.id);
      }
    }
    
    // Toggle inventory
    if (e.key === 'i' || e.key === 'I') {
      document.getElementById('inventory-panel').classList.toggle('visible');
    }
    
    // Chat
    if (e.key === 'Enter') {
      const chatInput = document.getElementById('chat-input');
      if (document.activeElement === chatInput) {
        if (chatInput.value.trim()) {
          room.send({
            type: 'chat',
            message: chatInput.value,
            echo: true
          });
          chatInput.value = '';
        }
        chatInput.blur();
      } else {
        chatInput.focus();
      }
    }
  });
  
  document.addEventListener('keyup', (e) => {
    if (e.key === 'w' || e.key === 'W') STATE.input.w = false;
    if (e.key === 's' || e.key === 'S') STATE.input.s = false;
    if (e.key === 'a' || e.key === 'A') STATE.input.a = false;
    if (e.key === 'd' || e.key === 'D') STATE.input.d = false;
  });
  
  // Click to attack
  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left + STATE.camera.x;
    const clickY = e.clientY - rect.top + STATE.camera.y;
    
    // Find nearest enemy
    let target = null;
    let minDist = Infinity;
    
    for (const enemy of STATE.enemies) {
      if (enemy.hp <= 0) continue;
      const dist = distance(clickX, clickY, enemy.x, enemy.y);
      if (dist < 32 && dist < minDist) {
        minDist = dist;
        target = enemy;
      }
    }
    
    if (target) {
      // Use basic attack
      const basicSkill = STATE.player.hotbar[0];
      if (basicSkill && basicSkill.type === 'skill') {
        useSkill(basicSkill.id);
      }
    }
  });
}

// ===== CHARACTER CREATION =====
function setupCharacterCreation() {
  const classOptions = document.querySelectorAll('.class-option');
  const nameInput = document.getElementById('name-input');
  const startButton = document.getElementById('start-button');
  
  classOptions.forEach(option => {
    option.addEventListener('click', () => {
      classOptions.forEach(o => o.classList.remove('selected'));
      option.classList.add('selected');
      STATE.selectedClass = option.dataset.class;
    });
  });
  
  startButton.addEventListener('click', async () => {
    if (!STATE.selectedClass) {
      alert('Please select a class!');
      return;
    }
    
    const name = nameInput.value.trim() || 'Hero';
    STATE.playerName = name;
    
    // Check for existing save
    const savedData = await loadPlayer();
    
    if (savedData) {
      STATE.player = createPlayer(savedData.class, savedData.name, savedData);
      addChatMessage(`Welcome back, ${STATE.player.name}!`, 'system');
    } else {
      STATE.player = createPlayer(STATE.selectedClass, name);
      addChatMessage(`Welcome to Realm of Eternity, ${STATE.player.name}!`, 'system');
      await savePlayer();
    }
    
    loadChunksAroundPlayer();
    
    document.getElementById('loading-screen').classList.add('hidden');
    
    gameLoop();
  });
}

// ===== GAME LOOP =====
let lastTime = Date.now();

function gameLoop() {
  const now = Date.now();
  const dt = (now - lastTime) / 1000;
  lastTime = now;
  
  updatePlayer(dt);
  updateEnemies(dt);
  syncPlayerPosition();
  
  render();
  updateUI();
  
  requestAnimationFrame(gameLoop);
}

// ===== INITIALIZATION =====
async function init() {
  console.log('Initializing Realm of Eternity...');
  
  // Show character creation
  document.getElementById('character-creation').style.display = 'block';
  document.getElementById('initial-loading').style.display = 'none';
  
  await initMultiplayer();
  setupInput();
  setupCharacterCreation();
  
  // Generate inventory grid
  const invGrid = document.getElementById('inventory-grid');
  for (let i = 0; i < 24; i++) {
    const slot = document.createElement('div');
    slot.className = 'inventory-slot';
    invGrid.appendChild(slot);
  }
  
  addChatMessage('Welcome to Realm of Eternity!', 'system');
  addChatMessage('Use WASD to move, 1-8 for skills, Click to attack', 'system');
}

init();