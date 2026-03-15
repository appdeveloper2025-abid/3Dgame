import * as THREE from 'three';
import { OrbitControls } from 'https://unpkg.com/three@0.128.0/examples/jsm/controls/OrbitControls.js';

export class SceneManager {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.lights = [];
        this.arena = null;
    }
    
    async init() {
        this.createScene();
        this.createCamera();
        this.createRenderer();
        this.createLights();
        this.createArena();
        this.setupPostProcessing();
        
        // Remove loading screen after setup
        setTimeout(() => {
            document.getElementById('loading-screen').style.opacity = '0';
            setTimeout(() => {
                document.getElementById('loading-screen').style.display = 'none';
            }, 500);
        }, 2000);
    }
    
    createScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x050510);
        this.scene.fog = new THREE.Fog(0x050510, 10, 30);
    }
    
    createCamera() {
        this.camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camera.position.set(0, 3, 8);
        this.camera.lookAt(0, 1, 0);
    }
    
    createRenderer() {
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.5;
        document.body.appendChild(this.renderer.domElement);
    }
    
    createLights() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0x404060);
        this.scene.add(ambientLight);
        
        // Main directional light (sun)
        const mainLight = new THREE.DirectionalLight(0xffeedd, 1.5);
        mainLight.position.set(5, 10, 7);
        mainLight.castShadow = true;
        mainLight.receiveShadow = true;
        mainLight.shadow.mapSize.width = 1024;
        mainLight.shadow.mapSize.height = 1024;
        const d = 10;
        mainLight.shadow.camera.left = -d;
        mainLight.shadow.camera.right = d;
        mainLight.shadow.camera.top = d;
        mainLight.shadow.camera.bottom = -d;
        mainLight.shadow.camera.near = 1;
        mainLight.shadow.camera.far = 15;
        this.scene.add(mainLight);
        
        // Neon lights for arena
        const colors = [0xff3366, 0x33ff66, 0x3366ff, 0xffaa33];
        const positions = [
            [-4, 2, -4],
            [4, 2, -4],
            [-4, 2, 4],
            [4, 2, 4]
        ];
        
        positions.forEach((pos, i) => {
            const light = new THREE.PointLight(colors[i], 1, 8);
            light.position.set(pos[0], pos[1], pos[2]);
            this.scene.add(light);
            
            // Add visible light bulb
            const bulbGeometry = new THREE.SphereGeometry(0.15, 16, 16);
            const bulbMaterial = new THREE.MeshStandardMaterial({ 
                color: colors[i],
                emissive: colors[i],
                emissiveIntensity: 2
            });
            const bulb = new THREE.Mesh(bulbGeometry, bulbMaterial);
            bulb.position.copy(light.position);
            this.scene.add(bulb);
        });
        
        // Add floating particles for atmosphere
        const particleCount = 500;
        const particles = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        
        for (let i = 0; i < particleCount; i++) {
            positions[i*3] = (Math.random() - 0.5) * 20;
            positions[i*3+1] = Math.random() * 8;
            positions[i*3+2] = (Math.random() - 0.5) * 20;
        }
        
        particles.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        
        const particleMaterial = new THREE.PointsMaterial({
            size: 0.05,
            color: 0x88aaff,
            transparent: true,
            blending: THREE.AdditiveBlending
        });
        
        const particleSystem = new THREE.Points(particles, particleMaterial);
        this.scene.add(particleSystem);
    }
    
    createArena() {
        // Create floor with reflection effect
        const floorGeometry = new THREE.CircleGeometry(8, 32);
        const floorMaterial = new THREE.MeshStandardMaterial({
            color: 0x1a1a2e,
            roughness: 0.3,
            metalness: 0.8,
            emissive: 0x050510
        });
        const floor = new THREE.Mesh(floorGeometry, floorMaterial);
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = 0;
        floor.receiveShadow = true;
        this.scene.add(floor);
        
        // Add grid pattern on floor
        const gridHelper = new THREE.GridHelper(16, 20, 0xff3366, 0x3366ff);
        gridHelper.position.y = 0.01;
        this.scene.add(gridHelper);
        
        // Create arena pillars
        const pillarCount = 6;
        for (let i = 0; i < pillarCount; i++) {
            const angle = (i / pillarCount) * Math.PI * 2;
            const radius = 6;
            const x = Math.cos(angle) * radius;
            const z = Math.sin(angle) * radius;
            
            // Pillar
            const pillarGeo = new THREE.CylinderGeometry(0.4, 0.6, 3, 8);
            const pillarMat = new THREE.MeshStandardMaterial({
                color: 0x222233,
                roughness: 0.4,
                metalness: 0.3,
                emissive: 0x111122
            });
            const pillar = new THREE.Mesh(pillarGeo, pillarMat);
            pillar.position.set(x, 1.5, z);
            pillar.castShadow = true;
            pillar.receiveShadow = true;
            this.scene.add(pillar);
            
            // Neon ring on pillar
            const ringGeo = new THREE.TorusGeometry(0.45, 0.05, 16, 32);
            const ringMat = new THREE.MeshStandardMaterial({
                color: 0xff3366,
                emissive: 0xff3366,
                emissiveIntensity: 2
            });
            const ring = new THREE.Mesh(ringGeo, ringMat);
            ring.position.set(x, 2.5, z);
            ring.rotation.x = Math.PI / 2;
            this.scene.add(ring);
        }
    }
    
    setupPostProcessing() {
        // Add a simple ambient light
        const ambient = new THREE.AmbientLight(0x404060);
        this.scene.add(ambient);
    }
    
    updateCamera(targetPosition) {
        // Smooth camera follow
        const idealOffset = new THREE.Vector3(0, 3, 8);
        const idealPosition = targetPosition.clone().add(idealOffset);
        
        this.camera.position.lerp(idealPosition, 0.1);
        this.camera.lookAt(targetPosition);
    }
    
    render() {
        if (this.renderer && this.scene && this.camera) {
            this.renderer.render(this.scene, this.camera);
        }
    }
    
    onResize() {
        if (this.camera && this.renderer) {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        }
    }
}