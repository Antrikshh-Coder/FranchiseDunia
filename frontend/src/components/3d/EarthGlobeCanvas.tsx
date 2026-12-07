'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  createProceduralEarthTextures,
  GLOBAL_HUBS,
  latLonToVector3,
} from './earthTextures';

const GLOBE_RADIUS = 1.95;

const CONNECTION_PAIRS: Array<[number, number]> = [
  [0, 2], // New York <-> London
  [2, 4], // London <-> Dubai
  [4, 5], // Dubai <-> Mumbai
  [5, 6], // Mumbai <-> Singapore
  [6, 7], // Singapore <-> Tokyo
  [6, 8], // Singapore <-> Sydney
  [0, 9], // New York <-> Sao Paulo
  [2, 10], // London <-> Johannesburg
  [3, 11], // Frankfurt <-> Nairobi
  [1, 3], // Toronto <-> Frankfurt
];

function AtmosphereRim() {
  const shaderArgs = useMemo(
    () => ({
      uniforms: {
        glowColor: { value: new THREE.Color('#7CC8FF') },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vViewPosition = -mvPosition.xyz;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 glowColor;
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        void main() {
          vec3 viewDir = normalize(vViewPosition);
          float fresnel = pow(1.0 - max(0.0, dot(vNormal, viewDir)), 2.2);
          gl_FragColor = vec4(glowColor, fresnel * 1.05);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      depthWrite: false,
    }),
    []
  );

  return (
    <mesh scale={1.16}>
      <sphereGeometry args={[GLOBE_RADIUS, 48, 48]} />
      <shaderMaterial args={[shaderArgs]} />
    </mesh>
  );
}

function OuterGlowHalo() {
  const shaderArgs = useMemo(
    () => ({
      uniforms: {
        glowColor: { value: new THREE.Color('#38BDF8') },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vViewPosition = -mvPosition.xyz;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 glowColor;
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        void main() {
          vec3 viewDir = normalize(vViewPosition);
          float rim = pow(max(0.0, 0.72 - dot(vNormal, viewDir)), 3.2);
          gl_FragColor = vec4(glowColor, rim * 0.42);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.FrontSide,
      depthWrite: false,
    }),
    []
  );

  return (
    <mesh scale={1.015}>
      <sphereGeometry args={[GLOBE_RADIUS, 48, 48]} />
      <shaderMaterial args={[shaderArgs]} />
    </mesh>
  );
}

function HolographicPedestal() {
  const innerRingRef = useRef<THREE.Mesh>(null);

  useFrame((_state, delta) => {
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z += delta * 0.35;
    }
  });

  return (
    <group position={[0, -2.14, 0]}>
      {/* Base shadow disc */}
      <mesh position={[0, -0.22, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[3.05, 64]} />
        <meshBasicMaterial color="#051430" transparent opacity={0.55} />
      </mesh>

      {/* Wide lower metallic silver-blue beveled collar */}
      <mesh position={[0, -0.11, 0]}>
        <cylinderGeometry args={[2.38, 2.74, 0.16, 72]} />
        <meshStandardMaterial color="#5A7DB2" metalness={0.86} roughness={0.22} />
      </mesh>

      {/* Mid dark sapphire structural ring */}
      <mesh position={[0, -0.02, 0]}>
        <cylinderGeometry args={[2.12, 2.34, 0.08, 72]} />
        <meshStandardMaterial color="#17386E" metalness={0.88} roughness={0.2} />
      </mesh>

      {/* Upper precision metallic top collar */}
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[1.82, 2.04, 0.09, 72]} />
        <meshStandardMaterial color="#8EB3E2" metalness={0.9} roughness={0.18} />
      </mesh>

      {/* Bright glowing white-cyan neon rings recessed in pedestal tiers */}
      <mesh position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.85, 0.032, 16, 112]} />
        <meshBasicMaterial color="#E0F4FF" transparent opacity={0.98} />
      </mesh>
      <mesh position={[0, 0.015, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.22, 0.035, 16, 112]} />
        <meshBasicMaterial color="#67D4FF" transparent opacity={0.92} />
      </mesh>
      <mesh position={[0, -0.07, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.56, 0.028, 16, 112]} />
        <meshBasicMaterial color="#93E2FF" transparent opacity={0.75} />
      </mesh>

      {/* Segmented rotating holographic ring on top pad */}
      <mesh ref={innerRingRef} position={[0, 0.11, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.18, 1.72, 56, 1, 0, Math.PI * 1.65]} />
        <meshBasicMaterial color="#7DD3FC" transparent opacity={0.48} side={THREE.DoubleSide} />
      </mesh>

      {/* Upward volumetric holographic projection cone cupping the globe */}
      <mesh position={[0, 0.62, 0]}>
        <cylinderGeometry args={[1.98, 1.64, 1.02, 56, 1, true]} />
        <meshBasicMaterial
          color="#60B8FF"
          transparent
          opacity={0.17}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

interface GlobeContentProps {
  reducedMotion: boolean;
  isVisible: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  dragDeltaRef: React.MutableRefObject<{ x: number; y: number; isDragging: boolean }>;
}

function GlobeContent({
  reducedMotion,
  isVisible,
  pointerRef,
  dragDeltaRef,
}: GlobeContentProps) {
  const globeGroupRef = useRef<THREE.Group>(null);
  const ringOneRef = useRef<THREE.Mesh>(null);
  const ringTwoRef = useRef<THREE.Mesh>(null);
  const ringThreeRef = useRef<THREE.Mesh>(null);
  const orbitNodeOneRef = useRef<THREE.Mesh>(null);
  const orbitNodeTwoRef = useRef<THREE.Mesh>(null);
  const pulseRefs = useRef<Array<THREE.Mesh | null>>([]);
  const techGridRef = useRef<THREE.Mesh>(null);

  const fallbackTextures = useMemo(() => createProceduralEarthTextures(), []);
  const [loadedMap, setLoadedMap] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let active = true;
    const loader = new THREE.TextureLoader();
    loader.load(
      '/textures/earth-equirectangular.jpg',
      (tex) => {
        if (!active) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 8;
        tex.needsUpdate = true;
        setLoadedMap(tex);
      },
      undefined,
      () => {
        // Keep procedural fallback textures if image fails
      }
    );

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (loadedMap) loadedMap.dispose();
    };
  }, [loadedMap]);

  const hubPositions = useMemo(
    () => GLOBAL_HUBS.map((hub) => latLonToVector3(hub.lat, hub.lon, GLOBE_RADIUS + 0.024)),
    []
  );

  // Curved 3D glowing connection arcs bridging global commerce corridors
  const connectionArcs = useMemo(() => {
    return CONNECTION_PAIRS.map(([fromIdx, toIdx]) => {
      const start = hubPositions[fromIdx];
      const end = hubPositions[toIdx];
      const mid = start.clone().add(end).multiplyScalar(0.5);
      const distance = start.distanceTo(end);
      mid.normalize().multiplyScalar(GLOBE_RADIUS + 0.24 + distance * 0.2);
      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const tubeGeo = new THREE.TubeGeometry(curve, 36, 0.012, 8, false);
      return { curve, tubeGeo };
    });
  }, [hubPositions]);

  useEffect(() => {
    return () => {
      connectionArcs.forEach((arc) => arc.tubeGeo.dispose());
    };
  }, [connectionArcs]);

  useFrame((state, delta) => {
    if (!isVisible || !globeGroupRef.current) return;

    if (dragDeltaRef.current.x !== 0 || dragDeltaRef.current.y !== 0) {
      globeGroupRef.current.rotation.y += dragDeltaRef.current.x;
      globeGroupRef.current.rotation.x = THREE.MathUtils.clamp(
        globeGroupRef.current.rotation.x + dragDeltaRef.current.y,
        -0.65,
        0.65
      );
      dragDeltaRef.current.x *= 0.85;
      dragDeltaRef.current.y *= 0.85;
      if (Math.abs(dragDeltaRef.current.x) < 0.0005) dragDeltaRef.current.x = 0;
      if (Math.abs(dragDeltaRef.current.y) < 0.0005) dragDeltaRef.current.y = 0;
    }

    if (!reducedMotion) {
      if (!dragDeltaRef.current.isDragging) {
        globeGroupRef.current.rotation.y += delta * 0.11;
        const targetX = 0.16 + pointerRef.current.y * 0.12;
        const targetZ = -pointerRef.current.x * 0.06;
        globeGroupRef.current.rotation.x = THREE.MathUtils.lerp(
          globeGroupRef.current.rotation.x,
          targetX,
          0.04
        );
        globeGroupRef.current.rotation.z = THREE.MathUtils.lerp(
          globeGroupRef.current.rotation.z,
          targetZ,
          0.04
        );
      }

      if (techGridRef.current) {
        techGridRef.current.rotation.y -= delta * 0.03;
      }

      const t = state.clock.getElapsedTime();

      if (ringOneRef.current) {
        ringOneRef.current.rotation.z += delta * 0.18;
      }
      if (ringTwoRef.current) {
        ringTwoRef.current.rotation.z -= delta * 0.14;
      }
      if (ringThreeRef.current) {
        ringThreeRef.current.rotation.y += delta * 0.15;
      }

      if (orbitNodeOneRef.current) {
        const angle = t * 0.78;
        orbitNodeOneRef.current.position.set(
          Math.cos(angle) * 2.66,
          Math.sin(angle) * 2.66,
          0
        );
      }
      if (orbitNodeTwoRef.current) {
        const angle = -t * 0.6 + 2.2;
        orbitNodeTwoRef.current.position.set(
          Math.cos(angle) * 2.46,
          Math.sin(angle) * 2.46,
          0
        );
      }

      connectionArcs.forEach((arc, idx) => {
        const mesh = pulseRefs.current[idx];
        if (!mesh) return;
        const progress = (t * 0.34 + idx * 0.14) % 1;
        const pos = arc.curve.getPoint(progress);
        mesh.position.copy(pos);
      });
    }
  });

  const activeDiffuse = loadedMap ?? fallbackTextures.diffuseMap;

  return (
    <group position={[0, 0.32, 0]}>
      {/* Main Luminous Rotating Earth Sphere */}
      <group ref={globeGroupRef} rotation={[0.16, 0.35, -0.04]}>
        <mesh>
          <sphereGeometry args={[GLOBE_RADIUS, 72, 72]} />
          <meshStandardMaterial
            map={activeDiffuse}
            emissiveMap={loadedMap ? loadedMap : fallbackTextures.emissiveMap}
            emissive={new THREE.Color('#78B8FF')}
            emissiveIntensity={loadedMap ? 0.95 : 1.3}
            roughness={0.32}
            metalness={0.22}
          />
        </mesh>

        {/* Subtle luminous meridian/coordinate lattice */}
        <mesh ref={techGridRef}>
          <sphereGeometry args={[GLOBE_RADIUS * 1.012, 24, 16]} />
          <meshBasicMaterial color="#A5D8FF" wireframe transparent opacity={0.11} />
        </mesh>

        <OuterGlowHalo />
        <AtmosphereRim />

        {/* Illuminated Global Hub Nodes */}
        {hubPositions.map((pos, idx) => (
          <group key={GLOBAL_HUBS[idx].name} position={pos}>
            <mesh>
              <sphereGeometry args={[0.042, 12, 12]} />
              <meshBasicMaterial color={idx % 2 === 0 ? '#BAE6FD' : '#FFE08A'} />
            </mesh>
            <mesh scale={2.1}>
              <sphereGeometry args={[0.042, 12, 12]} />
              <meshBasicMaterial
                color={idx % 2 === 0 ? '#38BDF8' : '#FBBF24'}
                transparent
                opacity={0.4}
              />
            </mesh>
          </group>
        ))}

        {/* Glowing 3D Intercontinental Network Arcs */}
        {connectionArcs.map((arc, idx) => (
          <group key={idx}>
            <mesh geometry={arc.tubeGeo}>
              <meshBasicMaterial
                color={idx % 2 === 0 ? '#E0F2FE' : '#7DD3FC'}
                transparent
                opacity={0.86}
              />
            </mesh>
            <mesh
              ref={(el) => {
                pulseRefs.current[idx] = el;
              }}
            >
              <sphereGeometry args={[0.04, 10, 10]} />
              <meshBasicMaterial color="#FFFFFF" />
            </mesh>
          </group>
        ))}
      </group>

      {/* Primary Wide Sweeping Equatorial Halo Ring (matching reference horizontal sweep) */}
      <group rotation={[Math.PI / 2.25, -0.14, 0]}>
        <mesh ref={ringOneRef}>
          <torusGeometry args={[2.66, 0.022, 18, 144]} />
          <meshBasicMaterial color="#E6F5FF" transparent opacity={0.92} />
        </mesh>
        <mesh rotation={[0, 0, 0.25]}>
          <torusGeometry args={[2.8, 0.011, 16, 144]} />
          <meshBasicMaterial color="#7DD3FC" transparent opacity={0.55} />
        </mesh>
        <mesh ref={orbitNodeOneRef}>
          <sphereGeometry args={[0.055, 12, 12]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
      </group>

      {/* Diagonal Energy Halo Ring */}
      <group rotation={[Math.PI / 2.5, 0.34, 0.22]}>
        <mesh ref={ringTwoRef}>
          <torusGeometry args={[2.46, 0.014, 16, 128]} />
          <meshBasicMaterial color="#BAE6FD" transparent opacity={0.68} />
        </mesh>
        <mesh ref={orbitNodeTwoRef}>
          <sphereGeometry args={[0.044, 12, 12]} />
          <meshBasicMaterial color="#7DD3FC" />
        </mesh>
      </group>

      {/* Vertical Meridian Energy Ring framing the sphere */}
      <mesh ref={ringThreeRef} rotation={[0.28, 0.55, Math.PI / 4]}>
        <torusGeometry args={[2.22, 0.01, 14, 128]} />
        <meshBasicMaterial color="#93C5FD" transparent opacity={0.45} />
      </mesh>

      <HolographicPedestal />
    </group>
  );
}

export interface EarthGlobeCanvasProps {
  reducedMotion: boolean;
  onWebglError: () => void;
}

export default function EarthGlobeCanvas({ reducedMotion, onWebglError }: EarthGlobeCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const dragDeltaRef = useRef({ x: 0, y: 0, isDragging: false });
  const lastDragPosRef = useRef({ x: 0, y: 0 });
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        setIsVisible(entries[0]?.isIntersecting ?? true);
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      onPointerDown={(e) => {
        dragDeltaRef.current.isDragging = true;
        lastDragPosRef.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        pointerRef.current = { x: nx, y: ny };

        if (dragDeltaRef.current.isDragging) {
          const dx = e.clientX - lastDragPosRef.current.x;
          const dy = e.clientY - lastDragPosRef.current.y;
          dragDeltaRef.current.x = dx * 0.008;
          dragDeltaRef.current.y = dy * 0.006;
          lastDragPosRef.current = { x: e.clientX, y: e.clientY };
        }
      }}
      onPointerUp={() => {
        dragDeltaRef.current.isDragging = false;
      }}
      onPointerLeave={() => {
        dragDeltaRef.current.isDragging = false;
        pointerRef.current = { x: 0, y: 0 };
      }}
      title="Drag to rotate the 3D Earth"
      className="h-full w-full cursor-grab active:cursor-grabbing"
    >
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0.02, 6.85], fov: 44 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            onWebglError();
          });
        }}
      >
        <ambientLight intensity={1.9} color="#D6EAFF" />
        <directionalLight position={[4, 5, 6]} intensity={2.8} color="#FFFFFF" />
        <pointLight position={[-5, 1, 5]} intensity={1.9} color="#FFE7B3" />
        <pointLight position={[0, -4, 3]} intensity={2.2} color="#60C8FF" />
        <GlobeContent
          reducedMotion={reducedMotion}
          isVisible={isVisible}
          pointerRef={pointerRef}
          dragDeltaRef={dragDeltaRef}
        />
      </Canvas>
    </div>
  );
}
