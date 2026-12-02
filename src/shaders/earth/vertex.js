export const earthVertexShader = `
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;

void main() {
    vec4 modelPosition = modelMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * viewMatrix * modelPosition;

    vUv = uv;
    // Transform normal into world space for accurate lighting calculation
    vNormal = normalize((modelMatrix * vec4(normal, 0.0)).xyz);
    vPosition = modelPosition.xyz;
}
`;
