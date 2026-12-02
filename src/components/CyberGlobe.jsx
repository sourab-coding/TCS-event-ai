import React, { Suspense, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Stars, Html } from '@react-three/drei';
import * as THREE from 'three';
import { Earth } from './Earth';

const GEO_COORDS = {
  'Moscow': { lat: 55.7558, lng: 37.6173 },
  'Beijing': { lat: 39.9042, lng: 116.4074 },
  'Pyongyang': { lat: 39.0392, lng: 125.7625 },
  'LAN': { lat: 19.0760, lng: 72.8777 }, // Internal fallback
  'Mumbai': { lat: 19.0760, lng: 72.8777 } // Our home target
};

const REGION_COORDS = {
  'ap-south-1': { lat: 19.0760, lng: 72.8777, label: 'Mumbai' },
  'us-east-1': { lat: 38.9072, lng: -77.0369, label: 'N. Virginia' },
  'eu-central-1': { lat: 50.1109, lng: 8.6821, label: 'Frankfurt' },
  'ap-northeast-2': { lat: 37.5665, lng: 126.9780, label: 'Seoul' }
};

function getCartesianCoordinates(lat, lng, radius) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = (radius * Math.sin(phi) * Math.sin(theta));
  const y = (radius * Math.cos(phi));
  return new THREE.Vector3(x, y, z);
}

const ThreatArc = ({ start, end, sourceCity, targetCity, color = "#ff3a30" }) => {
  const [hovered, setHovered] = useState(false);
  
  const curve = useMemo(() => {
    const startVec = getCartesianCoordinates(start.lat, start.lng, 2.0);
    const endVec = getCartesianCoordinates(end.lat, end.lng, 2.0);
    
    // Find a control point high above the midpoint for the arc
    const midPoint = new THREE.Vector3().addVectors(startVec, endVec).multiplyScalar(0.5);
    const distance = startVec.distanceTo(endVec);
    midPoint.normalize().multiplyScalar(2.0 + distance * 0.5); 

    return new THREE.QuadraticBezierCurve3(startVec, midPoint, endVec);
  }, [start, end]);

  const tubeGeom = useMemo(() => new THREE.TubeGeometry(curve, 64, 0.015, 8, false), [curve]);

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(color) },
        uProgress: { value: 0.0 },
        uOpacity: { value: 1.0 }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uProgress;
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          if (vUv.x > uProgress) discard;
          gl_FragColor = vec4(uColor, uOpacity);
        }
      `,
      transparent: true,
      depthTest: false
    });
  }, [color]);

  const progressRef = useRef(0);
  const packetRef = useRef();
  
  useFrame(() => {
    if (progressRef.current < 1.0) {
      progressRef.current += 0.0035; // Slower, steady animation
      const p = Math.min(progressRef.current, 1.0);
      material.uniforms.uProgress.value = p;
      
      if (packetRef.current) {
        // Move the glowing packet along the curve
        const point = curve.getPoint(p);
        packetRef.current.position.copy(point);
      }
    }
  });

  return (
    <group>
      <mesh 
        geometry={tubeGeom} 
        material={material} 
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { setHovered(false); document.body.style.cursor = 'auto'; }}
      >
        {hovered && (
          <Html position={curve.getPoint(0.5)} center style={{ pointerEvents: 'none' }}>
            <div style={{
              background: 'rgba(9,9,11,0.9)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255,58,48,0.5)',
              padding: '6px 12px',
              borderRadius: 8,
              color: '#fff',
              fontFamily: '"SF Mono", monospace',
              fontSize: 12,
              whiteSpace: 'nowrap',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              boxShadow: '0 8px 16px rgba(0,0,0,0.5)',
              animation: 'slideUpFade 0.2s ease both'
            }}>
              <div style={{ color: '#ff3a30', fontWeight: 'bold' }}>{sourceCity}</div>
              <div style={{ color: '#98989D' }}>→</div>
              <div style={{ color: '#00d2ff', fontWeight: 'bold' }}>{targetCity}</div>
            </div>
          </Html>
        )}
      </mesh>
      
      {/* Traveling Glowing Packet */}
      <mesh ref={packetRef} position={curve.getPoint(0)}>
        <sphereGeometry args={[0.04, 16, 16]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>

      {/* Target Marker */}
      <mesh position={curve.getPoint(1)}>
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshBasicMaterial color={color} />
      </mesh>
      {/* Source Marker */}
      <mesh position={curve.getPoint(0)}>
        <sphereGeometry args={[0.03, 16, 16]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
    </group>
  );
};

const RegionMarker = ({ geo }) => {
  const position = useMemo(() => getCartesianCoordinates(geo.lat, geo.lng, 2.02), [geo]);
  
  // Continuous radar pulse effect for the region
  const pulseRef1 = useRef();
  const pulseRef2 = useRef();
  
  useFrame(({ clock }) => {
    const time = clock.getElapsedTime();
    if (pulseRef1.current) {
      const scale1 = 1 + ((time * 1.5) % 2);
      pulseRef1.current.scale.set(scale1, scale1, scale1);
      pulseRef1.current.material.opacity = Math.max(0, 0.6 - (scale1 - 1) * 0.3);
    }
    if (pulseRef2.current) {
      const scale2 = 1 + (((time * 1.5) + 1) % 2);
      pulseRef2.current.scale.set(scale2, scale2, scale2);
      pulseRef2.current.material.opacity = Math.max(0, 0.6 - (scale2 - 1) * 0.3);
    }
  });

  return (
    <group position={position}>
      {/* Solid inner core */}
      <mesh>
        <sphereGeometry args={[0.025, 16, 16]} />
        <meshBasicMaterial color="#30D158" />
      </mesh>
      
      {/* Radar pulse rings */}
      <mesh ref={pulseRef1}>
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshBasicMaterial color="#30D158" transparent opacity={0.6} depthWrite={false} />
      </mesh>
      <mesh ref={pulseRef2}>
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshBasicMaterial color="#30D158" transparent opacity={0.6} depthWrite={false} />
      </mesh>
    </group>
  );
};

const AnimatedGlobeGroup = ({ sourceGeo, targetGeo, mouse, hovered, sourceCity, targetCity, regionModeGeo }) => {
  const groupRef = useRef();
  
  // Calculate the starting rotation so the arc faces the camera
  const initialRotationY = useMemo(() => {
    if (regionModeGeo) {
      return -(regionModeGeo.lng * (Math.PI / 180)) - Math.PI / 2;
    }
    if (!sourceGeo) return 1.5;
    const midLng = (sourceGeo.lng + targetGeo.lng) / 2;
    // The texture maps so 0 long is at a specific angle. We offset to face camera (+Z axis)
    return -(midLng * (Math.PI / 180)) - Math.PI / 2;
  }, [sourceGeo, targetGeo, regionModeGeo]);

  useFrame(() => {
    if (groupRef.current) {
      // Interactive parallax tilt
      const targetX = 0.2 + (hovered ? mouse.y * 0.2 : 0);
      const targetY = initialRotationY + (hovered ? mouse.x * 0.2 : 0);
      
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetX, 0.05);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetY, 0.05);
    }
  });

  return (
    <group ref={groupRef} rotation={[0.2, initialRotationY, 0]}>
      <Earth 
        sunDirection={new THREE.Vector3(-1, 0.5, 0.5).normalize()} 
        cameraDistance={4.5} 
        axialTilt={false} 
        atmosphereColor={regionModeGeo ? "#30D158" : "#00d2ff"} 
        twilightColor={regionModeGeo ? "#064e3b" : "#ff3a30"}
      />
      {sourceGeo && !regionModeGeo && (
        <ThreatArc start={sourceGeo} end={targetGeo} sourceCity={sourceCity} targetCity={targetCity} />
      )}
      {regionModeGeo && (
        <RegionMarker geo={regionModeGeo} />
      )}
    </group>
  );
};

const CameraAnimator = () => {
  useFrame((state) => {
    // Ease the camera from its starting close position out to z=6.0 slowly
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, 6.0, 0.015);
  });
  return null;
};

export const CyberGlobe = ({ activeAlert, region }) => {
  const [hovered, setHovered] = React.useState(false);
  const [mouse, setMouse] = React.useState({ x: 0, y: 0 });

  const handlePointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    // Normalize mouse position relative to the container center (-1 to 1)
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    setMouse({ x, y });
  };

  const sourceGeo = activeAlert && GEO_COORDS[activeAlert.geo_city] 
    ? GEO_COORDS[activeAlert.geo_city] 
    : null;
  const targetGeo = GEO_COORDS['Mumbai'];
  
  const regionModeGeo = (!activeAlert && region && REGION_COORDS[region]) 
    ? REGION_COORDS[region] 
    : null;

  return (
    <div 
      style={{ width: '100%', height: '100%', minHeight: 500, position: 'relative' }}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => { setHovered(false); setMouse({ x: 0, y: 0 }); }}
      onPointerMove={handlePointerMove}
    >
      {/* Start camera slightly above surface [0, 0, 3.0] so earth is perfectly in frame and not clipped */}
      <Canvas 
        camera={{ position: [0, 0, 3.0], fov: 45 }} 
        dpr={[1, 1.5]} 
        gl={{ powerPreference: "high-performance", antialias: false }}
      >
        <ambientLight intensity={0.05} />
        
        <Suspense fallback={null}>
           <AnimatedGlobeGroup 
              sourceGeo={sourceGeo} 
              targetGeo={targetGeo} 
              mouse={mouse} 
              hovered={hovered} 
              sourceCity={activeAlert?.geo_city} 
              targetCity="Mumbai"
              regionModeGeo={regionModeGeo}
           />
        </Suspense>
        
        <CameraAnimator />
      </Canvas>
    </div>
  );
};
