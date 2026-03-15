import * as THREE from 'https://unpkg.com/three@0.128.0/build/three.module.js';
import { SceneManager } from './scene.js';
import { Player } from './player.js';
import { Enemy } from './enemy.js';
import { Controls } from './controls.js';
import { CombatSystem } from './combat.js';
import { UIManager } from './ui.js';

class Game {
    constructor() {
        this.sceneManager = null;
        this.uiManager = null;
        this.controls = null;
        this.combatSystem = null;
        
        this.player = null;
        this.enemy = null;
        
        this.clock = new THREE.Clock();
        this.gameState = 'loading';
        this.animationFrameId = null;
        
        this.init();
    }
    
    async init() {
        try {
            // Initialize managers
            this.sceneManager = new SceneManager();
            this.uiManager = new UIManager();
            this.controls = new Controls();
            this.combatSystem = new CombatSystem();
            
            // Initialize scene first
            await this.sceneManager.init();
            
            // Create player and enemy
            this.player = new Player(this.sceneManager.scene);
            this.enemy = new Enemy(this.sceneManager.scene);
            
            // Setup combat system with references
            this.combatSystem.init(this.player, this.enemy, this.uiManager);
            
            // Setup event listeners
            this.setupEventListeners();
            
            // Hide loading screen and show menu
            setTimeout(() => {
                this.hideLoadingScreen();
                this.showMenu();
            }, 1500);
            
            // Start game loop
            this.gameLoop();
            
        } catch (error) {
            console.error('Game initialization failed:', error);
            this.showErrorMessage();
        }
    }
    
    hideLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            loadingScreen.style.opacity = '0';
            loadingScreen.style.transition = 'opacity 0.5s';
            setTimeout(() => {
                loadingScreen.style.display = 'none';
            }, 500);
        }
    }
    
    showErrorMessage() {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            loadingScreen.innerHTML = `
                <div class="loading-content">
                    <h1>ABID FIGHTING ARENA</h1>
                    <h2>Created by ABID MEHMOOD</h2>
                    <p style="color: #ff3366;">Failed to load game. Please refresh.</p>
                    <button onclick="location.reload()" style="margin-top: 20px; padding: 10px 30px;">REFRESH</button>
                </div>
            `;
        }
    }
    
    setupEventListeners() {
        // Menu buttons
        const startBtn = document.getElementById('start-game');
        const controlsBtn = document.getElementById('controls-btn');
        const creditsBtn = document.getElementById('credits-btn');
        const restartBtn = document.getElementById('restart-game');
        const menuBtn = document.getElementById('menu-btn');
        
        if (startBtn) startBtn.addEventListener('click', () => this.startGame());
        if (controlsBtn) controlsBtn.addEventListener('click', () => this.showControls());
        if (creditsBtn) creditsBtn.addEventListener('click', () => this.showCredits());
        if (restartBtn) restartBtn.addEventListener('click', () => this.restartGame());
        if (menuBtn) menuBtn.addEventListener('click', () => this.showMenu());
        
        // Back buttons
        document.querySelectorAll('.back-btn').forEach(btn => {
            btn.addEventListener('click', () => this.showMenu());
        });
        
        // Window resize
        window.addEventListener('resize', () => this.onResize());
    }
    
    showMenu() {
        this.gameState = 'menu';
        
        // Hide all screens
        const screens = ['menu-screen', 'controls-screen', 'credits-screen', 'gameover-screen', 'hud'];
        screens.forEach(id => {
            const el = document.getElementById(id);
            if (el) el.classList.add('hidden');
        });
        
        // Show menu
        const menuScreen = document.getElementById('menu-screen');
        if (menuScreen) menuScreen.classList.remove('hidden');
    }
    
    showControls() {
        document.getElementById('menu-screen')?.classList.add('hidden');
        document.getElementById('controls-screen')?.classList.remove('hidden');
    }
    
    showCredits() {
        document.getElementById('menu-screen')?.classList.add('hidden');
        document.getElementById('credits-screen')?.classList.remove('hidden');
    }
    
    startGame() {
        this.gameState = 'playing';
        
        // Hide menu screens
        document.getElementById('menu-screen')?.classList.add('hidden');
        document.getElementById('controls-screen')?.classList.add('hidden');
        document.getElementById('credits-screen')?.classList.add('hidden');
        document.getElementById('gameover-screen')?.classList.add('hidden');
        
        // Show HUD
        const hud = document.getElementById('hud');
        if (hud) hud.classList.remove('hidden');
        
        // Reset game state
        if (this.player) this.player.reset();
        if (this.enemy) this.enemy.reset();
        if (this.combatSystem) this.combatSystem.reset();
        if (this.uiManager) this.uiManager.resetHealthBars();
    }
    
    restartGame() {
        this.startGame();
    }
    
    gameOver(winner) {
        this.gameState = 'gameover';
        
        // Hide HUD
        const hud = document.getElementById('hud');
        if (hud) hud.classList.add('hidden');
        
        // Show game over screen
        const gameoverScreen = document.getElementById('gameover-screen');
        if (gameoverScreen) {
            gameoverScreen.classList.remove('hidden');
            
            const message = winner === 'player' ? 'YOU WIN!' : 'YOU LOSE!';
            const titleEl = document.getElementById('gameover-title');
            const messageEl = document.getElementById('gameover-message');
            
            if (titleEl) titleEl.textContent = message;
            if (messageEl) messageEl.textContent = 'Created by ABID MEHMOOD';
        }
    }
    
    gameLoop() {
        if (!this.animationFrameId) {
            this.animate();
        }
    }
    
    animate = () => {
        this.animationFrameId = requestAnimationFrame(this.animate);
        
        if (!this.sceneManager || !this.player || !this.enemy) return;
        
        const delta = Math.min(this.clock.getDelta(), 0.1); // Cap delta to prevent huge jumps
        
        if (this.gameState === 'playing') {
            // Update controls
            if (this.controls) {
                this.controls.update();
                
                // Update player with controls
                if (this.player) {
                    this.player.update(delta, this.controls.keys);
                }
                
                // Update enemy AI
                if (this.enemy && this.player) {
                    this.enemy.update(delta, this.player);
                }
                
                // Update combat system
                if (this.combatSystem) {
                    this.combatSystem.update(delta, this.controls.keys);
                }
            }
            
            // Update camera to follow player
            if (this.player && this.player.mesh) {
                this.sceneManager.updateCamera(this.player.mesh.position);
            }
        }
        
        // Render scene
        this.sceneManager.render();
    }
    
    onResize() {
        if (this.sceneManager) {
            this.sceneManager.onResize();
        }
    }
}

// Start the game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Hide loading screen after 2 seconds if game fails to start
    setTimeout(() => {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen && loadingScreen.style.display !== 'none') {
            loadingScreen.style.opacity = '0';
            setTimeout(() => {
                loadingScreen.style.display = 'none';
                document.getElementById('menu-screen')?.classList.remove('hidden');
            }, 500);
        }
    }, 3000);
    
    // Initialize game
    window.game = new Game();
});