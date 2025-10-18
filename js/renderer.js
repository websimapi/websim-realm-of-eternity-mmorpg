import { STATE } from './state.js';
import { CANVAS_WIDTH, CANVAS_HEIGHT, TILE_SIZE, CHUNK_SIZE, BIOMES, ENEMIES } from './config.js';
import { getChunkKey } from './world.js';

// ===== RENDERING =====
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

export function render() {
  if (!STATE.player) return;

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
    ...STATE.enemies,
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

    if (entity.hp <= 0 && entity.type) { // dead enemy
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - (Date.now() - entity.deathTime) / 2000);
      ctx.translate(screenX, screenY);
      ctx.rotate(Math.PI / 2); // fall over
      const enemyData = ENEMIES[entity.type];
      ctx.fillStyle = enemyData.color;
      ctx.fillRect(-16, -16, 32, 32);
      ctx.font = '20px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(enemyData.emoji, 0, 5);
      ctx.restore();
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