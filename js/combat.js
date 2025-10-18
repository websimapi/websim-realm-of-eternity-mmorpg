import { STATE } from './state.js';
import { SKILLS, ENEMIES } from './config.js';
import { distance, random } from './utils.js';
import { addChatMessage, updateUI } from './ui.js';

// ===== COMBAT SYSTEM =====
export function useSkill(skillId) {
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

export function showDamageNumber(x, y, damage, color) {
  const elem = document.createElement('div');
  elem.className = 'damage-number';
  elem.textContent = Math.round(damage);
  elem.style.color = color;
  elem.style.left = (x - STATE.camera.x) + 'px';
  elem.style.top = (y - STATE.camera.y - 20) + 'px';
  document.getElementById('game-container').appendChild(elem);

  setTimeout(() => elem.remove(), 1000);
}