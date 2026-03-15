import * as THREE from 'three';

export class Enemy {
    constructor(scene) {
        this.scene = scene;
        this.mesh = null;
        this.mixer = null;
        this.animations = {};
        this.health = 100;
        this.maxHealth = 100;
        this.position = new THREE.Vector3(0, 0, 0);
        this.speed = 0.08;
        this.attackRange = 2;
        self.isAttacking = false;
        this.attackCooldown = 0;
        this.kickCooldown = 0;
        this.state = 'idle'; // idle, approaching, attacking, retreating
        this.difficulty = 'medium';
        
        this.createEnemy();
    }
    
    createEnemy() {
        // Create a temporary enemy mesh (darker colors for enemy)
        const geometry = new THREE.Group();
        
        // Body
        const bodyGeo = new THREE.CylinderGeometry(0.55, 0.55, 1.9, 8);
        const bodyMat = new THREE.MeshStandardMaterial({ 
            color: 0xff3366,
            roughness: 0.3,
            metalness: 0.2,
            emissive: 0x331122
        });
        const body = new THREE.Mesh(bodyGeo, bodyMat);
        body.position.y = 0.95;
        body.castShadow = true;
        body.receiveShadow = true;
        geometry.add(body);
        
        // Head
        const headGeo = new THREE.SphereGeometry(0.32, 16);
        const headMat = new THREE.MeshStandardMaterial({ 
            color: 0xaa6644,
            roughness: 0.3
        });
        const head = new THREE.Mesh(headGeo, headMat);
        head.position.y = 1.9 + 0.3;
        head.castShadow = true;
        head.receiveShadow = true;
        geometry.add(head);
        
        // Arms
        const armGeo = new THREE.CylinderGeometry(0.17, 0.17, 0.85);
        const armMat = new THREE.MeshStandardMaterial({ color: 0xff3366, roughness: 0.3 });
        
        // Left arm
        const leftArm = new THREE.Mesh(armGeo, armMat);
        leftArm.position.set(-0.65, 1.45, 0);
        leftArm.rotation.z = 0.2;
        leftArm.castShadow = true;
        leftArm.receiveShadow = true;
        geometry.add(leftArm);
        
        // Right arm
        const rightArm = new THREE.Mesh(armGeo, armMat);
        rightArm.position.set(0.65, 1.45, 0);
        rightArm.rotation.z = -0.2;
        rightArm.castShadow = true;
        rightArm.receiveShadow = true;
        geometry.add(rightArm);
        
        // Legs
        const legGeo = new THREE.CylinderGeometry(0.22, 0.22, 1.0);
        const legMat = new THREE.MeshStandardMaterial({ color: 0xaa2244, roughness: 0.4 });
        
        // Left leg
        const leftLeg = new THREE.Mesh(legGeo, legMat);
        leftLeg.position.set(-0.28, 0.5, 0);
        leftLeg.castShadow = true;
        leftLeg.receiveShadow = true;
        geometry.add(leftLeg);
        
        // Right leg
        const rightLeg = new THREE.Mesh(legGeo, legMat);
        rightLeg.position.set(0.28, 0.5, 0);
        rightLeg.castShadow = true;
        rightLeg.receiveShadow = true;
        geometry.add(rightLeg);
        
        // Add glowing red eyes
        const eyeGeo = new THREE.SphereGeometry(0.12, 8);
        const eyeMat = new THREE.MeshStandardMaterial({ 
            color: 0xff0000,
            emissive: 0xff0000,
            emissiveIntensity: 3
        });
        
        const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
        leftEye.position.set(-0.16, 2.1, 0.27);
        geometry.add(leftEye);
        
        const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
        rightEye.position.set(0.16, 2.1, 0.27);
        geometry.add(rightEye);
        
        // Add horns
        const hornGeo = new THREE.ConeGeometry(0.1, 0.3);
        const hornMat = new THREE.MeshStandardMaterial({ color: 0x333333, emissive: 0x220000 });
        
        const leftHorn = new THREE.Mesh(hornGeo, hornMat);
        leftHorn.position.set(-0.2, 2.2, 0.1);
        leftHorn.rotation.z = -0.3;
        geometry.add(leftHorn);
        
        const rightHorn = new THREE.Mesh(hornGeo, hornMat);
        rightHorn.position.set(0.2, 2.2, 0.1);
        rightHorn.rotation.z = 0.3;
        geometry.add(rightHorn);
        
        this.mesh = geometry;
        this.mesh.position.set(0, 0, 3);
        this.mesh.castShadow = true;
        this.mesh.receiveShadow = true;
        
        this.scene.add(this.mesh);
    }
    
    update(delta, player) {
        if (!this.mesh || !player) return;
        
        // Update cooldowns
        if (this.attackCooldown > 0) {
            this.attackCooldown -= delta;
        }
        if (this.kickCooldown > 0) {
            this.kickCooldown -= delta;
        }
        
        // Calculate distance to player
        const distanceToPlayer = this.mesh.position.distanceTo(player.mesh.position);
        
        // Simple AI state machine
        switch(this.state) {
            case 'idle':
                if (distanceToPlayer < 8) {
                    this.state = 'approaching';
                }
                break;
                
            case 'approaching':
                if (distanceToPlayer > 7) {
                    this.state = 'idle';
                } else if (distanceToPlayer < this.attackRange) {
                    this.state = 'attacking';
                } else {
                    // Move towards player
                    const direction = new THREE.Vector3()
                        .subVectors(player.mesh.position, this.mesh.position)
                        .normalize();
                    
                    this.mesh.position.x += direction.x * this.speed * delta * 60;
                    this.mesh.position.z += direction.z * this.speed * delta * 60;
                    
                    // Rotate to face player
                    this.mesh.rotation.y = Math.atan2(direction.x, direction.z);
                }
                break;
                
            case 'attacking':
                if (distanceToPlayer > this.attackRange + 0.5) {
                    this.state = 'approaching';
                } else {
                    // Attack player
                    this.performAttack(player);
                    
                    // Small cooldown between attacks
                    this.state = 'retreating';
                    setTimeout(() => {
                        if (this.state === 'retreating') {
                            this.state = 'approaching';
                        }
                    }, 1000);
                }
                break;
                
            case 'retreating':
                // Move back slightly
                const retreatDir = new THREE.Vector3()
                    .subVectors(this.mesh.position, player.mesh.position)
                    .normalize();
                
                this.mesh.position.x += retreatDir.x * this.speed * 0.5 * delta * 60;
                this.mesh.position.z += retreatDir.z * this.speed * 0.5 * delta * 60;
                break;
        }
        
        // Boundary constraints
        const boundary = 5;
        this.mesh.position.x = Math.max(-boundary, Math.min(boundary, this.mesh.position.x));
        this.mesh.position.z = Math.max(-boundary, Math.min(boundary, this.mesh.position.z));
        
        // Update position reference
        this.position.copy(this.mesh.position);
    }
    
    performAttack(player) {
        // Randomly choose between punch and kick
        if (Math.random() > 0.5) {
            this.punch(player);
        } else {
            this.kick(player);
        }
    }
    
    punch(player) {
        if (this.attackCooldown > 0) return;
        
        this.attackCooldown = 0.6;
        
        // Visual feedback
        const rightArm = this.mesh.children[2]; // Assuming right arm is at index 2
        if (rightArm) {
            rightArm.rotation.x = -1.5;
            rightArm.rotation.z = 0;
            
            setTimeout(() => {
                rightArm.rotation.x = 0;
                rightArm.rotation.z = -0.2;
            }, 200);
        }
        
        // Apply damage to player
        player.takeDamage(15);
    }
    
    kick(player) {
        if (this.kickCooldown > 0) return;
        
        this.kickCooldown = 0.8;
        
        // Visual feedback
        const rightLeg = this.mesh.children[5]; // Assuming right leg is at index 5
        if (rightLeg) {
            rightLeg.rotation.x = 1.2;
            
            setTimeout(() => {
                rightLeg.rotation.x = 0;
            }, 300);
        }
        
        // Apply damage to player
        player.takeDamage(20);
    }
    
    takeDamage(amount) {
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
        
        // Stagger enemy
        this.state = 'retreating';
        setTimeout(() => {
            if (this.state === 'retreating') {
                this.state = 'approaching';
            }
        }, 800);
        
        return this.health <= 0;
    }
    
    reset() {
        this.health = this.maxHealth;
        this.mesh.position.set(0, 0, 3);
        this.state = 'idle';
        this.attackCooldown = 0;
        this.kickCooldown = 0;
    }
}