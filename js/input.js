import { STATE } from './state.js';
import { useSkill } from './combat.js';
import { room } from './network.js';
import { distance } from './utils.js';

// ===== INPUT HANDLING =====
export function setupInput() {
  const canvas = document.getElementById('game-canvas');

  document.addEventListener('keydown', (e) => {
    if (document.activeElement !== document.getElementById('chat-input')) {
        if (e.key === 'w' || e.key === 'W') STATE.input.w = true;
        if (e.key === 's' || e.key === 'S') STATE.input.s = true;
        if (e.key === 'a' || e.key === 'A') STATE.input.a = true;
        if (e.key === 'd' || e.key === 'D') STATE.input.d = true;
    }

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
            echo: true,
            username: STATE.player.name,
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