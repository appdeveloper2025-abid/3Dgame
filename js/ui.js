export class UIManager {
    constructor() {
        this.playerHealthBar = document.getElementById('player-health');
        this.enemyHealthBar = document.getElementById('enemy-health');
        this.comboCounter = document.getElementById('combo-counter');
        this.loadingScreen = document.getElementById('loading-screen');
        this.hud = document.getElementById('hud');
        
        this.comboTimer = null;
        this.comboValue = 0;
    }
    
    updatePlayerHealth(health) {
        if (this.playerHealthBar) {
            const percentage = Math.max(0, health);
            this.playerHealthBar.style.width = percentage + '%';
            
            // Change color based on health
            if (percentage < 25) {
                this.playerHealthBar.style.background = 'linear-gradient(90deg, #ff0000, #ff4444)';
            } else if (percentage < 50) {
                this.playerHealthBar.style.background = 'linear-gradient(90deg, #ffaa00, #ffcc00)';
            } else {
                this.playerHealthBar.style.background = 'linear-gradient(90deg, #ff3366, #ff6b6b)';
            }
        }
    }
    
    updateEnemyHealth(health) {
        if (this.enemyHealthBar) {
            const percentage = Math.max(0, health);
            this.enemyHealthBar.style.width = percentage + '%';
            
            // Change color based on health
            if (percentage < 25) {
                this.enemyHealthBar.style.background = 'linear-gradient(90deg, #ff0000, #ff4444)';
            } else if (percentage < 50) {
                this.enemyHealthBar.style.background = 'linear-gradient(90deg, #ffaa00, #ffcc00)';
            } else {
                this.enemyHealthBar.style.background = 'linear-gradient(90deg, #ff3366, #ff6b6b)';
            }
        }
    }
    
    updateCombo(combo) {
        if (!this.comboCounter) return;
        
        this.comboValue = combo;
        
        if (combo > 1) {
            this.comboCounter.classList.remove('hidden');
            this.comboCounter.textContent = combo + 'x COMBO!';
            
            // Add animation class
            this.comboCounter.style.animation = 'none';
            this.comboCounter.offsetHeight; // Trigger reflow
            this.comboCounter.style.animation = 'pulse 0.5s';
            
            // Clear existing timer
            if (this.comboTimer) {
                clearTimeout(this.comboTimer);
            }
            
            // Hide combo counter after 2 seconds
            this.comboTimer = setTimeout(() => {
                this.comboCounter.classList.add('hidden');
            }, 2000);
        }
    }
    
    showDamageNumber(amount, position, isPlayer) {
        // This would create floating damage numbers
        // For now, just a placeholder
        console.log(`${isPlayer ? 'Enemy' : 'Player'} took ${amount} damage`);
    }
    
    showMessage(message, duration = 2000) {
        // Create temporary message element
        const messageEl = document.createElement('div');
        messageEl.className = 'game-message';
        messageEl.textContent = message;
        messageEl.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            color: #ff3366;
            font-size: 3rem;
            font-weight: bold;
            text-shadow: 0 0 30px rgba(255, 51, 102, 0.5);
            z-index: 1000;
            animation: fadeInOut ${duration}ms;
        `;
        
        document.body.appendChild(messageEl);
        
        setTimeout(() => {
            messageEl.remove();
        }, duration);
    }
    
    resetHealthBars() {
        if (this.playerHealthBar) {
            this.playerHealthBar.style.width = '100%';
            this.playerHealthBar.style.background = 'linear-gradient(90deg, #ff3366, #ff6b6b)';
        }
        
        if (this.enemyHealthBar) {
            this.enemyHealthBar.style.width = '100%';
            this.enemyHealthBar.style.background = 'linear-gradient(90deg, #ff3366, #ff6b6b)';
        }
        
        if (this.comboCounter) {
            this.comboCounter.classList.add('hidden');
            this.comboValue = 0;
        }
    }
    
    showLoading() {
        if (this.loadingScreen) {
            this.loadingScreen.classList.remove('hidden');
        }
    }
    
    hideLoading() {
        if (this.loadingScreen) {
            this.loadingScreen.classList.add('hidden');
        }
    }
    
    showHUD() {
        if (this.hud) {
            this.hud.classList.remove('hidden');
        }
    }
    
    hideHUD() {
        if (this.hud) {
            this.hud.classList.add('hidden');
        }
    }
}

// Add animation keyframes to document
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeInOut {
        0% { opacity: 0; transform: translate(-50%, -50%) scale(0.5); }
        20% { opacity: 1; transform: translate(-50%, -50%) scale(1.2); }
        30% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
        80% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
        100% { opacity: 0; transform: translate(-50%, -50%) scale(1.5); }
    }
`;
document.head.appendChild(style);