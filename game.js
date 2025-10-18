// ===== CONSTANTS & CONFIG =====
// removed TILE_SIZE, CHUNK_SIZE, CANVAS_WIDTH, CANVAS_HEIGHT, PLAYER_SPEED, ENEMY_SPEED, ATTACK_RANGE, AGGRO_RANGE, NETWORK_UPDATE_RATE

// ===== GAME DATA =====
// removed CLASSES, SKILLS, ENEMIES, BIOMES

// ===== UTILITY FUNCTIONS =====
// removed random(), distance(), lerp(), clamp(), generateId()

// ===== GAME STATE =====
// removed STATE object, now in js/state.js

// ===== DATABASE & NETWORK =====
// removed room, savePlayer(), loadPlayer() - moved to js/network.js

// ===== WORLD GENERATION =====
// removed getChunkKey(), generateChunk(), loadChunksAroundPlayer() - moved to js/world.js

// ===== ENTITY SYSTEM =====
// removed createPlayer(), updatePlayer(), updateEnemies(), handlePlayerDeath() - moved to js/entities.js

// ===== COMBAT SYSTEM =====
// removed useSkill(), handleEnemyDeath(), showDamageNumber() - moved to js/combat.js

// ===== RENDERING =====
// removed canvas, ctx, render() - moved to js/renderer.js

// ===== UI SYSTEM =====
// removed updateUI() - moved to js/ui.js

// ===== CHAT SYSTEM =====
// removed addChatMessage() - moved to js/ui.js

// ===== MULTIPLAYER SYNC =====
// removed initMultiplayer(), syncPlayerPosition() - moved to js/network.js

// ===== INPUT HANDLING =====
// removed setupInput() - moved to js/input.js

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
  
  loadChunksAroundPlayer();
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