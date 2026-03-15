import * as THREE from 'three';

export class Player {
    constructor(scene) {
        this.scene = scene;
        this.mesh = null;
        this.mixer = null;
        this.animations = {};
        this.health = 100;
        this.maxHealth = 100;
        this.position = new THREE.Vector3(0, 0, 0);
        this.speed = 0.1;
        this.rotationSpeed = 0.05;
        this.isAttacking = false;
        self.isBlocking = false;
        this.attackCooldown = 0;
        this.kickCooldown = 0;
        this.comboCount = 0;
        this.comboTimer = 0;
        
        this.createPlayer();
    }
    
    createPlayer() {
        // Create a temporary player mesh until we load the actual model
        const geometry = new THREE.Group();
        
        // Body
        const bodyGeo = new THREE.CylinderGeometry(0.5, 0.5, 1.8, 8);
        const bodyMat = new THREE.MeshStandardMaterial({ 
            color: 0x3366ff,
            roughness: 0.3,
            metalness: 0.1,
            emissive: 0x112244
        });
        const body = new THREE.Mesh(bodyGeo, bodyMat);
        body.position.y = 0.9;
        body.castShadow = true;
        body.receiveShadow = true;
        geometry.add(body);
        
        // Head
        const headGeo = new THREE.SphereGeometry(0.3, 16);
        const headMat = new THREE.MeshStandardMaterial({ 
            color: 0xffaa88,
            roughness: 0.2
        });
        const head = new THREE.Mesh(headGeo, headMat);
        head.position.y = 1.8 + 0.3;
        head.castShadow = true;
        head.receiveShadow = true;
        geometry.add(head);
        
        // Arms
        const armGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.8);
        const armMat = new THREE.MeshStandardMaterial({ color: 0x3366ff, roughness: 0.3 });
        
        // Left arm
        const leftArm = new THREE.Mesh(armGeo, armMat);
        leftArm.position.set(-0.6, 1.4, 0);
        leftArm.rotation.z = 0.2;
        leftArm.castShadow = true;
        leftArm.receiveShadow = true;
        geometry.add(leftArm);
        
        // Right arm
        const rightArm = new THREE.Mesh(armGeo, armMat);
        rightArm.position.set(0.6, 1.4, 0);
        rightArm.rotation.z = -0.2;
        rightArm.castShadow = true;
        rightArm.receiveShadow = true;
        geometry.add(rightArm);
        
        // Legs
        const legGeo = new THREE.CylinderGeometry(0.2, 0.2, 1.0);
        const legMat = new THREE.MeshStandardMaterial({ color: 0x2244aa, roughness: 0.4 });
        
        // Left leg
        const leftLeg = new THREE.Mesh(legGeo, legMat);
        leftLeg.position.set(-0.25, 0.5, 0);
        leftLeg.castShadow = true;
        leftLeg.receiveShadow = true;
        geometry.add(leftLeg);
        
        // Right leg
        const rightLeg = new THREE.Mesh(legGeo, legMat);
        rightLeg.position.set(0.25, 0.5, 0);
        rightLeg.castShadow = true;
        rightLeg.receiveShadow = true;
        geometry.add(rightLeg);
        
        // Add glowing eyes
        const eyeGeo = new THREE.SphereGeometry(0.1, 8);
        const eyeMat = new THREE.MeshStandardMaterial({ 
            color: 0xff3366,
            emissive: 0xff3366,
            emissiveIntensity: 2
        });
        
        const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
        leftEye.position.set(-0.15, 2.0, 0.25);
        geometry.add(leftEye);
        
        const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
        rightEye.position.set(0.15, 2.0, 0.25);
        geometry.add(rightEye);
        
        this.mesh = geometry;
        this.mesh.position.set(0, 0, -3);
        this.mesh.castShadow = true;
        this.mesh.receiveShadow = true;
        
        this.scene.add(this.mesh);
    }
    
    update(delta, keys) {
        if (!this.mesh) return;
        
        // Update cooldowns
        if (this.attackCooldown > 0) {
            this.attackCooldown -= delta;
        }
        if (this.kickCooldown > 0) {
            this.kickCooldown -= delta;
        }
        if (this.comboTimer > 0) {
            this.comboTimer -= delta;
            if (this.comboTimer <= 0) {
                this.comboCount = 0;
            }
        }
        
        // Movement
        const moveSpeed = this.speed * delta * 60;
        
        if (keys['KeyW']) {
            this.mesh.position.z -= moveSpeed;
        }
        if (keys['KeyS']) {
            this.mesh.position.z += moveSpeed;
        }
        if (keys['KeyA']) {
            this.mesh.position.x -= moveSpeed;
        }
        if (keys['KeyD']) {
            this.mesh.position.x += moveSpeed;
        }
        
        // Blocking
        this.isBlocking = keys['Space'];
        
        // Rotate to face movement direction
        if (keys['KeyW'] || keys['KeyS'] || keys['KeyA'] || keys['KeyD']) {
            const angle = Math.atan2(this.mesh.position.x, this.mesh.position.z);
            // Smooth rotation
            this.mesh.rotation.y = angle;
        }
        
        // Boundary constraints
        const boundary = 5;
        this.mesh.position.x = Math.max(-boundary, Math.min(boundary, this.mesh.position.x));
        this.mesh.position.z = Math.max(-boundary, Math.min(boundary, this.mesh.position.z));
        
        // Update position reference
        this.position.copy(this.mesh.position);
    }
    
    attack() {
        if (this.attackCooldown > 0 || this.isBlocking) return false;
        
        this.attackCooldown = 0.5;
        this.comboCount++;
        this.comboTimer = 2.0;
        
        // Visual feedback - swing arm
        this.animateAttack();
        
        return true;
    }
    
    kick() {
        if (this.kickCooldown > 0 || this.isBlocking) return false;
        
        this.kickCooldown = 0.7;
        this.comboCount++;
        this.comboTimer = 2.0;
        
        // Visual feedback - kick
        this.animateKick();
        
        return true;
    }
    
    animateAttack() {
        // Simple attack animation
        const rightArm = this.mesh.children.find(child => 
            child.geometry && child.geometry.parameters && child.geometry.parameters.radiusTop === 0.15
        );
        
        if (rightArm) {
            rightArm.rotation.x = -1;
            rightArm.rotation.z = 0;
            
            setTimeout(() => {
                rightArm.rotation.x = 0;
                rightArm.rotation.z = -0.2;
            }, 200);
        }
    }
    
    animateKick() {
        // Simple kick animation
        const rightLeg = this.mesh.children[5]; // Assuming right leg is at index 5
        
        if (rightLeg) {
            rightLeg.rotation.x = 1;
            
            setTimeout(() => {
                rightLeg.rotation.x = 0;
            }, 300);
        }
    }
    
    takeDamage(amount) {
        if (this.isBlocking) {
            amount *= 0.3; // Reduce damage when blocking
        }
        
        this.health = Math.max(0, this.health - amount);
        
        // Visual feedback - flash red
        this.mesh.children.forEach(child => {
            if (child.material) {
                child.material.emissive.setHex(0xff0000);
                setTimeout(() => {
                    child.material.emissive.setHex(0x000000);
                }, 100);
            }
        });
        
        return this.health <= 0;
    }
    
    reset() {
        this.health = this.maxHealth;
        this.mesh.position.set(0, 0, -3);
        this.comboCount = 0;
        this.comboTimer = 0;
        this.attackCooldown = 0;
        this.kickCooldown = 0;
        this.isBlocking = false;
    }
}