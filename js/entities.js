import { STATE } from './state.js';
import { CLASSES, PLAYER_SPEED, ENEMIES, AGGRO_RANGE, ATTACK_RANGE, CANVAS_WIDTH, CANVAS_HEIGHT } from './config.js';
import { clamp, lerp, distance, generateId } from './utils.js';
import { savePlayer } from './network.js';
import { addChatMessage } from './ui.js';
import { showDamageNumber } from './combat.js';

// ===== ENTITY SYSTEM =====
export function createPlayer(classType, name, savedData = null) {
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
    hotbar: classData.skills.map((skill) => ({ type: 'skill', id: skill })),
    animation: 'idle',
    direction: 'down'
  };
}

export function updatePlayer(dt) {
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

export function updateEnemies(dt) {
  const livingEnemies = [];
  for (const enemy of STATE.enemies) {
    if (enemy.hp <= 0) {
      if (!enemy.deathTime) { // Mark for removal, but don't process further
          enemy.deathTime = Date.now();
      }
      if (Date.now() - enemy.deathTime < 2000) {
          livingEnemies.push(enemy); // keep it for death animation
      }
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
    livingEnemies.push(enemy);
  }

  STATE.enemies = livingEnemies;
}

function handlePlayerDeath() {
  addChatMessage('You died! Respawning...', 'system');
  STATE.player.hp = STATE.player.maxHp;
  STATE.player.mp = STATE.player.maxMp;
  STATE.player.x = 100;
  STATE.player.y = 100;
}