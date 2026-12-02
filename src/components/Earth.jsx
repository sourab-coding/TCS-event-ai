import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { earthVertexShader } from '../shaders/earth/vertex';
import { earthFragmentShader } from '../shaders/earth/fragment';

export const Earth = ({
  sunDirection,
  cameraDistance,
  cloudOffset = 0,
  axialTilt = true,
  atmosphereColor = '#00d2ff',
  twilightColor = '#ff6020',
  atmosphereStrength = 1.5,
  twilightStrength = 0.85,
  nightLightsStrength = 1.3,
  onSelect
}) => {
  const meshRef = useRef(null);
  const groupRef = useRef(null);

  // Load genuine 8K NASA textures
  const [dayTexture, nightTexture, specularCloudsTexture, cloudsTexture] = useTexture([
    '/textures/earth/day.jpg',
    '/textures/earth/night.jpg',
    '/textures/earth/specularClouds.jpg',
    '/textures/earth/clouds.jpg'
  ]);

  // Set anisotropic filtering, linear mipmapping, wrapping, and sRGB color space
  [dayTexture, nightTexture, specularCloudsTexture, cloudsTexture].forEach((tex) => {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.anisotropy = 16;
  });

  dayTexture.colorSpace = THREE.SRGBColorSpace;
  nightTexture.colorSpace = THREE.SRGBColorSpace;

  const uniforms = useMemo(
    () => ({
      uDayTexture: { value: dayTexture },
      uNightTexture: { value: nightTexture },
      uSpecularCloudsTexture: { value: specularCloudsTexture },
      uCloudTexture: { value: cloudsTexture },
      uSunDirection: { value: sunDirection },
      uAtmosphereColor: { value: new THREE.Color(atmosphereColor) },
      uTwilightColor: { value: new THREE.Color(twilightColor) },
      uAtmosphereStrength: { value: atmosphereStrength },
      uTwilightStrength: { value: twilightStrength },
      uNightLightsStrength: { value: nightLightsStrength },
      uCameraDistance: { value: cameraDistance },
      uCloudOffset: { value: cloudOffset },
      uTime: { value: 0 }
    }),
    [dayTexture, nightTexture, specularCloudsTexture, cloudsTexture, atmosphereColor, twilightColor, atmosphereStrength, twilightStrength, nightLightsStrength, cameraDistance, cloudOffset, sunDirection]
  );

  uniforms.uSunDirection.value.copy(sunDirection);
  uniforms.uAtmosphereColor.value.set(atmosphereColor);
  uniforms.uTwilightColor.value.set(twilightColor);
  uniforms.uAtmosphereStrength.value = atmosphereStrength;
  uniforms.uTwilightStrength.value = twilightStrength;
  uniforms.uNightLightsStrength.value = nightLightsStrength;
  uniforms.uCameraDistance.value = cameraDistance;
  uniforms.uCloudOffset.value = cloudOffset;

  useFrame((state) => {
    uniforms.uTime.value = state.clock.getElapsedTime();
  });

  const tiltAngle = axialTilt ? 0.409 : 0;

  return (
    <group ref={groupRef} rotation={[0, 0, tiltAngle]}>
      <mesh
        ref={meshRef}
        onClick={(e) => {
          e.stopPropagation();
          if (onSelect) onSelect();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'default';
        }}
      >
        <sphereGeometry args={[2, 128, 128]} />
        <shaderMaterial
          vertexShader={earthVertexShader}
          fragmentShader={earthFragmentShader}
          uniforms={uniforms}
        />
      </mesh>
    </group>
  );
};
