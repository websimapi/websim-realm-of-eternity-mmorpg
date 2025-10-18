import { STATE } from './state.js';
import { CLASSES, SKILLS } from './config.js';

// ===== UI SYSTEM =====
export function updateUI() {
  if (!STATE.player) return;

  const p = STATE.player;

  // Character info
  const charInfo = document.getElementById('character-info');
  if (charInfo) {
    charInfo.textContent = `Level ${p.level} ${CLASSES[p.class].name}`;
  }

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
export function addChatMessage(message, type = 'player') {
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