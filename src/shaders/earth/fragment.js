export const earthFragmentShader = `
uniform sampler2D uDayTexture;
uniform sampler2D uSpecularCloudsTexture;
uniform vec3 uSunDirection;
uniform vec3 uAtmosphereColor;
uniform float uAtmosphereStrength;
uniform float uCameraDistance;
uniform float uTime;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;

// High-frequency procedural noise for micro-terrain sharpness
float hash(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
}

float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
}

float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.5));
    for (int i = 0; i < 4; ++i) {
        v += a * noise(p);
        p = rot * p * 2.1 + vec2(100.0);
        a *= 0.5;
    }
    return v;
}

void main() {
    vec3 viewDirection = normalize(cameraPosition - vPosition);
    vec3 normal = normalize(vNormal);

    // Static cyber look: Always use day texture, but darkened
    vec3 baseColor = texture2D(uDayTexture, vUv).rgb;
    
    // Tint the globe with a deep, dark cyber blue/cyan tone
    vec3 cyberTint = vec3(0.05, 0.1, 0.15); 
    baseColor = mix(baseColor, cyberTint, 0.5);

    // Water mask for specular highlights
    float waterMask = texture2D(uSpecularCloudsTexture, vUv).r;
    float landMask = clamp(1.0 - waterMask, 0.0, 1.0);

    // Subtle edge highlight (Fresnel)
    float fresnel = dot(viewDirection, normal);
    fresnel = max(0.0, 1.0 - fresnel);
    float fPow = pow(fresnel, 2.5);
    
    vec3 atmosphereGlow = uAtmosphereColor * fPow * uAtmosphereStrength;
    
    // Final composite
    vec3 color = baseColor + atmosphereGlow;

    gl_FragColor = vec4(color, 1.0);

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}
`;
