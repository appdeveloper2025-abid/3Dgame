export class CombatSystem {
    constructor() {
        this.player = null;
        this.enemy = null;
        this.uiManager = null;
        
        this.combatTimer = 0;
        self.isInCombat = false;
        this.damageMultiplier = 1.0;
        
        // Sound effects (to be implemented)
        this.sounds = {
            punch: null,
            kick: null,
            hit: null,
            block: null
        };
    }
    
    init(player, enemy, uiManager) {
        this.player = player;
        this.enemy = enemy;
        this.uiManager = uiManager;
        
        this.loadSounds();
    }
    
    loadSounds() {
        // Placeholder for sound loading
        // In a real implementation, we would load audio files
        console.log('Loading combat sounds...');
    }
    
    update(delta, keys) {
        if (!this.player || !this.enemy) return;
        
        // Check if player is attacking
        if (keys && keys['KeyJ'] && this.player.attack()) {
            this.handlePlayerAttack('punch');
        }
        
        if (keys && keys['KeyK'] && this.player.kick()) {
            this.handlePlayerAttack('kick');
        }
        
        // Check for combat state
        const distance = this.player.position.distanceTo(this.enemy.position);
        this.isInCombat = distance < 3.0;
        
        // Update UI combo counter
        if (this.uiManager && this.player.comboCount > 0) {
            this.uiManager.updateCombo(this.player.comboCount);
        }
        
        // Check for deaths
        if (this.player.health <= 0) {
            this.handleGameOver('enemy');
        } else if (this.enemy.health <= 0) {
            this.handleGameOver('player');
        }
    }
    
    handlePlayerAttack(attackType) {
        const distance = this.player.position.distanceTo(this.enemy.position);
        
        // Check if enemy is in range
        if (distance > 2.5) {
            return false;
        }
        
        // Calculate damage based on attack type and combo
        let damage = attackType === 'punch' ? 10 : 15;
        damage *= this.damageMultiplier;
        
        // Add combo bonus
        if (this.player.comboCount > 1) {
            damage *= (1 + (this.player.comboCount * 0.1));
        }
        
        // Check if enemy is blocking (enemy AI can block)
        if (this.enemy.isBlocking) {
            damage *= 0.3;
            this.playSound('block');
        } else {
            this.playSound('hit');
        }
        
        // Apply damage to enemy
        const enemyDefeated = this.enemy.takeDamage(damage);
        
        // Visual feedback
        this.createHitEffect(this.enemy.position);
        
        // Update UI
        if (this.uiManager) {
            this.uiManager.updateEnemyHealth(this.enemy.health);
        }
        
        return true;
    }
    
    handleEnemyAttack(attackType) {
        // This is called from enemy AI
        const distance = this.player.position.distanceTo(this.enemy.position);
        
        if (distance > 2.5) {
            return false;
        }
        
        let damage = attackType === 'punch' ? 8 : 12;
        
        // Check if player is blocking
        if (this.player.isBlocking) {
            damage *= 0.3;
            this.playSound('block');
        } else {
            this.playSound('hit');
        }
        
        // Apply damage to player
        const playerDefeated = this.player.takeDamage(damage);
        
        // Visual feedback
        this.createHitEffect(this.player.position);
        
        // Update UI
        if (this.uiManager) {
            this.uiManager.updatePlayerHealth(this.player.health);
        }
        
        return true;
    }
    
    createHitEffect(position) {
        // This will be implemented with particle effects
        // For now, just a placeholder
        console.log('Hit effect at:', position);
    }
    
    playSound(soundType) {
        // Placeholder for sound playback
        console.log('Playing sound:', soundType);
    }
    
    handleGameOver(winner) {
        // Call game over in main game class
        if (window.game) {
            window.game.gameOver(winner);
        }
    }
    
    reset() {
        this.combatTimer = 0;
        this.isInCombat = false;
        this.damageMultiplier = 1.0;
        
        if (this.player) {
            this.player.reset();
        }
        
        if (this.enemy) {
            this.enemy.reset();
        }
    }
}