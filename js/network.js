import { STATE } from './state.js';
import { NETWORK_UPDATE_RATE } from './config.js';
import { addChatMessage } from './ui.js';

// ===== DATABASE & NETWORK =====
export const room = new WebsimSocket();

export async function savePlayer() {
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

export async function loadPlayer() {
  try {
    const saves = await room.collection('player_save').getList();
    if (saves && saves.length > 0) {
      return saves[saves.length - 1]; // Get most recent save
    }
  } catch (e) {
    console.log('No save found, creating new character');
  }
  return null;
}

// ===== MULTIPLAYER SYNC =====
export async function initMultiplayer() {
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

export function syncPlayerPosition() {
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