import { STATE } from './state.js';
import { BIOMES, ENEMIES, CHUNK_SIZE, TILE_SIZE } from './config.js';
import { random, generateId } from './utils.js';

// ===== WORLD GENERATION =====
export function getChunkKey(chunkX, chunkY) {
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

export function loadChunksAroundPlayer() {
  if (!STATE.player) return;
  const playerChunkX = Math.floor(STATE.player.x / (CHUNK_SIZE * TILE_SIZE));
  const playerChunkY = Math.floor(STATE.player.y / (CHUNK_SIZE * TILE_SIZE));

  let newEnemiesFound = false;
  const visibleChunks = new Set();

  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      const chunkX = playerChunkX + dx;
      const chunkY = playerChunkY + dy;
      const key = getChunkKey(chunkX, chunkY);
      visibleChunks.add(key);

      if (!STATE.chunks[key]) {
        STATE.chunks[key] = generateChunk(chunkX, chunkY);
        newEnemiesFound = true;
      }
    }
  }

  // Simple optimization: only re-aggregate enemies if new chunks were loaded.
  // A more robust solution would handle unloading chunks and their enemies.
  if(newEnemiesFound) {
      STATE.enemies = [];
      for (const key of visibleChunks) {
          if (STATE.chunks[key]) {
            STATE.enemies.push(...STATE.chunks[key].enemies.filter(e => e.hp > 0)); // only add living enemies
          }
      }
  }
}