// Vertex Shader
varying vec3 vNormal;
varying vec3 vViewPosition;
varying vec2 vUv;

void main() {
    vNormal = normalize(normalMatrix * normal);
    vUv = uv;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPosition = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
}
// Fragment Shader
uniform float time;
uniform vec3 lightPosition;
uniform vec3 lightColor;
uniform float lightIntensity;
uniform sampler2D map;
uniform bool useMap;

varying vec3 vNormal;
varying vec3 vViewPosition;
varying vec2 vUv;

void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPosition);
    
    // Base color
    vec4 baseColor = vec4(1.0);
    if (useMap) {
        baseColor = texture2D(map, vUv);
    } else {
        baseColor = vec4(0.8, 0.8, 0.8, 1.0);
    }
    
    // Lighting calculations
    vec3 lightDir = normalize(lightPosition);
    float diff = max(dot(normal, lightDir), 0.0);
    
    // Specular
    vec3 reflectDir = reflect(-lightDir, normal);
    float spec = pow(max(dot(viewDir, reflectDir), 0.0), 32.0);
    
    // Ambient
    float ambient = 0.3;
    
    // Neon pulse effect
    float pulse = sin(time * 3.0) * 0.5 + 0.5;
    vec3 neonColor = vec3(1.0, 0.2, 0.4) * pulse;
    
    // Combine lighting
    vec3 finalColor = baseColor.rgb * (ambient + diff * lightIntensity) + spec * lightColor + neonColor * 0.2;
    
    gl_FragColor = vec4(finalColor, baseColor.a);
}
