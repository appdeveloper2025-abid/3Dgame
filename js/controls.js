export class Controls {
    constructor() {
        this.keys = {};
        this.mouse = { x: 0, y: 0 };
        this.isMouseDown = false;
        
        this.init();
    }
    
    init() {
        // Keyboard events
        window.addEventListener('keydown', (e) => this.onKeyDown(e));
        window.addEventListener('keyup', (e) => this.onKeyUp(e));
        
        // Mouse events for future implementation
        window.addEventListener('mousedown', (e) => this.onMouseDown(e));
        window.addEventListener('mouseup', (e) => this.onMouseUp(e));
        window.addEventListener('mousemove', (e) => this.onMouseMove(e));
        
        // Prevent context menu on right click
        window.addEventListener('contextmenu', (e) => e.preventDefault());
    }
    
    onKeyDown(event) {
        this.keys[event.code] = true;
        
        // Prevent default for game controls
        if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyJ', 'KeyK', 'Space'].includes(event.code)) {
            event.preventDefault();
        }
    }
    
    onKeyUp(event) {
        this.keys[event.code] = false;
        
        // Prevent default for game controls
        if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyJ', 'KeyK', 'Space'].includes(event.code)) {
            event.preventDefault();
        }
    }
    
    onMouseDown(event) {
        this.isMouseDown = true;
    }
    
    onMouseUp(event) {
        this.isMouseDown = false;
    }
    
    onMouseMove(event) {
        this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    }
    
    update() {
        // This method will be called every frame
        // Any continuous control logic can go here
    }
    
    isKeyPressed(keyCode) {
        return this.keys[keyCode] || false;
    }
    
    getMovementVector() {
        const vector = { x: 0, z: 0 };
        
        if (this.keys['KeyW']) vector.z = -1;
        if (this.keys['KeyS']) vector.z = 1;
        if (this.keys['KeyA']) vector.x = -1;
        if (this.keys['KeyD']) vector.x = 1;
        
        // Normalize diagonal movement
        if (vector.x !== 0 && vector.z !== 0) {
            const length = Math.sqrt(vector.x * vector.x + vector.z * vector.z);
            vector.x /= length;
            vector.z /= length;
        }
        
        return vector;
    }
    
    getActionKeys() {
        return {
            punch: this.keys['KeyJ'],
            kick: this.keys['KeyK'],
            block: this.keys['Space'],
            special: this.keys['KeyL']
        };
    }
    
    reset() {
        this.keys = {};
        this.isMouseDown = false;
    }
}