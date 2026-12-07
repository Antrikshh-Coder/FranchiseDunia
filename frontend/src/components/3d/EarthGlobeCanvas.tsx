'use client';

import { Globe } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  createProceduralCloudTexture,
  createProceduralEarthTextures,
  GLOBAL_HUBS,
  latLonToVector3,
  type HubCoordinate,
} from './earthTextures';

export interface EarthGlobeCanvasProps {
  reducedMotion: boolean;
  onWebglError: () => void;
}

const GLOBE_RADIUS = 1.98;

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

export default function EarthGlobeCanvas({ reducedMotion, onWebglError }: EarthGlobeCanvasProps) {
  const router = useRouter();
  const hostRef = useRef<HTMLDivElement>(null);
  const [hoveredHub, setHoveredHub] = useState<HubCoordinate | null>(null);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      onWebglError();
      return;
    }

    const glCtx = renderer.getContext();
    if (!glCtx) {
      renderer.dispose();
      onWebglError();
      return;
    }

    const initialWidth = Math.max(container.clientWidth || 560, 320);
    const initialHeight = Math.max(container.clientHeight || 480, 320);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initialWidth, initialHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(canvas);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      onWebglError();
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, initialWidth / initialHeight, 0.1, 100);
    camera.position.set(0, -0.04, 7.2);

    // Rich studio & holographic rim lighting matching reference cobalt/gold contrast
    const ambientLight = new THREE.AmbientLight('#D6EBFF', 1.75);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight('#FFFFFF', 2.85);
    keyLight.position.set(4.5, 5.2, 6.5);
    scene.add(keyLight);

    const warmCityFill = new THREE.PointLight('#FFE2A3', 2.1, 20);
    warmCityFill.position.set(-5.2, 1.2, 5.0);
    scene.add(warmCityFill);

    const cyanPedestalGlow = new THREE.PointLight('#60C8FF', 3.1, 18);
    cyanPedestalGlow.position.set(0, -3.5, 3.2);
    scene.add(cyanPedestalGlow);

    const rootStage = new THREE.Group();
    rootStage.position.set(0, 0.24, 0);
    scene.add(rootStage);

    // Reusable procedural & loaded textures
    const proceduralTextures = createProceduralEarthTextures();
    const cloudTexture = createProceduralCloudTexture();
    const disposableGeometries: THREE.BufferGeometry[] = [];
    const disposableMaterials: THREE.Material[] = [];
    let loadedEarthMap: THREE.Texture | null = null;

    // 1. Main Rotating Earth Sphere Group
    const globeGroup = new THREE.Group();
    globeGroup.rotation.set(0.16, -0.35, -0.04);
    rootStage.add(globeGroup);

    const earthGeo = new THREE.SphereGeometry(GLOBE_RADIUS, 64, 64);
    const earthMat = new THREE.MeshStandardMaterial({
      map: proceduralTextures.diffuseMap,
      emissiveMap: proceduralTextures.emissiveMap,
      emissive: new THREE.Color('#75B8FF'),
      emissiveIntensity: 1.08,
      roughness: 0.32,
      metalness: 0.2,
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    globeGroup.add(earthMesh);
    disposableGeometries.push(earthGeo);
    disposableMaterials.push(earthMat);

    const textureLoader = new THREE.TextureLoader();
    textureLoader.load(
      '/textures/earth-equirectangular.jpg',
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        tex.needsUpdate = true;
        loadedEarthMap = tex;
        earthMat.map = tex;
        earthMat.emissiveMap = tex;
        earthMat.emissive = new THREE.Color('#9ED2FF');
        earthMat.emissiveIntensity = 1.05;
        earthMat.needsUpdate = true;
      },
      undefined,
      () => {
        // Keep high-contrast procedural fallback texture cleanly
      }
    );

    // 2. Subtle Atmospheric Cloud Veil
    const cloudGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.022, 48, 48);
    const cloudMat = new THREE.MeshStandardMaterial({
      map: cloudTexture,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
    });
    const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
    globeGroup.add(cloudMesh);
    disposableGeometries.push(cloudGeo);
    disposableMaterials.push(cloudMat);

    // 3. Holographic Coordinate Grid Shell
    const gridGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.011, 24, 16);
    const gridMat = new THREE.MeshBasicMaterial({
      color: '#BAE6FD',
      wireframe: true,
      transparent: true,
      opacity: 0.11,
    });
    const gridMesh = new THREE.Mesh(gridGeo, gridMat);
    globeGroup.add(gridMesh);
    disposableGeometries.push(gridGeo);
    disposableMaterials.push(gridMat);

    // 4. Soft Feathered Fresnel Atmospheric Halo (fades smoothly to 0 with no hard edge)
    const atmoGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.18, 48, 48);
    const atmoMat = new THREE.ShaderMaterial({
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
          float rim = max(0.0, dot(-vNormal, viewDir));
          float alpha = pow(rim, 3.2) * 1.15;
          gl_FragColor = vec4(glowColor, alpha);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      depthWrite: false,
    });
    globeGroup.add(new THREE.Mesh(atmoGeo, atmoMat));
    disposableGeometries.push(atmoGeo);
    disposableMaterials.push(atmoMat);

    // 5. Interactive Hub Nodes + Raycast Targets
    const hubPositions = GLOBAL_HUBS.map((h) => latLonToVector3(h.lat, h.lon, GLOBE_RADIUS + 0.03));
    const hubTargets: Array<{ mesh: THREE.Mesh; halo: THREE.Mesh; hub: HubCoordinate }> = [];
    const pinGeo = new THREE.SphereGeometry(0.052, 12, 12);
    const haloGeo = new THREE.SphereGeometry(0.095, 12, 12);
    disposableGeometries.push(pinGeo, haloGeo);

    hubPositions.forEach((pos, idx) => {
      const hub = GLOBAL_HUBS[idx];
      const pinMat = new THREE.MeshBasicMaterial({
        color: idx % 2 === 0 ? '#E0F2FE' : '#FFE08A',
      });
      const haloMat = new THREE.MeshBasicMaterial({
        color: idx % 2 === 0 ? '#38BDF8' : '#FBBF24',
        transparent: true,
        opacity: 0.45,
      });
      disposableMaterials.push(pinMat, haloMat);

      const pin = new THREE.Mesh(pinGeo, pinMat);
      pin.position.copy(pos);
      pin.userData = { hubIndex: idx };

      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.position.copy(pos);

      globeGroup.add(pin);
      globeGroup.add(halo);
      hubTargets.push({ mesh: pin, halo, hub });
    });

    // 6. Glowing 3D Connection Arcs + Traveling Data Pulses
    const pulseGeo = new THREE.SphereGeometry(0.044, 10, 10);
    const pulseMat = new THREE.MeshBasicMaterial({ color: '#FFFFFF' });
    disposableGeometries.push(pulseGeo);
    disposableMaterials.push(pulseMat);

    const connectionArcs = CONNECTION_PAIRS.map(([fromIdx, toIdx], idx) => {
      const start = hubPositions[fromIdx];
      const end = hubPositions[toIdx];
      const mid = start.clone().add(end).multiplyScalar(0.5);
      const distance = start.distanceTo(end);
      mid.normalize().multiplyScalar(GLOBE_RADIUS + 0.25 + distance * 0.2);

      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const tubeGeo = new THREE.TubeGeometry(curve, 36, 0.013, 8, false);
      const tubeMat = new THREE.MeshBasicMaterial({
        color: idx % 2 === 0 ? '#E6F5FF' : '#7DD3FC',
        transparent: true,
        opacity: 0.88,
      });
      disposableGeometries.push(tubeGeo);
      disposableMaterials.push(tubeMat);
      globeGroup.add(new THREE.Mesh(tubeGeo, tubeMat));

      const pulse = new THREE.Mesh(pulseGeo, pulseMat);
      globeGroup.add(pulse);
      return { curve, pulse };
    });

    // 7. Sweeping Radiant Orbital Rings & Orbiting Satellites
    const ringOneGroup = new THREE.Group();
    ringOneGroup.rotation.set(Math.PI / 2.25, -0.14, 0);
    rootStage.add(ringOneGroup);

    const ring1Geo = new THREE.TorusGeometry(2.68, 0.022, 16, 144);
    const ring1Mat = new THREE.MeshBasicMaterial({ color: '#E8F6FF', transparent: true, opacity: 0.94 });
    const ring1Mesh = new THREE.Mesh(ring1Geo, ring1Mat);
    ringOneGroup.add(ring1Mesh);

    const ring1OuterGeo = new THREE.TorusGeometry(2.84, 0.011, 14, 144);
    const ring1OuterMat = new THREE.MeshBasicMaterial({ color: '#7DD3FC', transparent: true, opacity: 0.56 });
    ringOneGroup.add(new THREE.Mesh(ring1OuterGeo, ring1OuterMat));

    const satGeo = new THREE.SphereGeometry(0.058, 12, 12);
    const satMat = new THREE.MeshBasicMaterial({ color: '#FFFFFF' });
    const satOne = new THREE.Mesh(satGeo, satMat);
    ringOneGroup.add(satOne);
    disposableGeometries.push(ring1Geo, ring1OuterGeo, satGeo);
    disposableMaterials.push(ring1Mat, ring1OuterMat, satMat);

    const ringTwoGroup = new THREE.Group();
    ringTwoGroup.rotation.set(Math.PI / 2.52, 0.34, 0.22);
    rootStage.add(ringTwoGroup);

    const ring2Geo = new THREE.TorusGeometry(2.48, 0.014, 14, 128);
    const ring2Mat = new THREE.MeshBasicMaterial({ color: '#BAE6FD', transparent: true, opacity: 0.68 });
    const ring2Mesh = new THREE.Mesh(ring2Geo, ring2Mat);
    ringTwoGroup.add(ring2Mesh);

    const satTwoMat = new THREE.MeshBasicMaterial({ color: '#7DD3FC' });
    const satTwo = new THREE.Mesh(satGeo, satTwoMat);
    ringTwoGroup.add(satTwo);
    disposableGeometries.push(ring2Geo);
    disposableMaterials.push(ring2Mat, satTwoMat);

    const ring3Geo = new THREE.TorusGeometry(2.24, 0.011, 12, 128);
    const ring3Mat = new THREE.MeshBasicMaterial({ color: '#93C5FD', transparent: true, opacity: 0.45 });
    const ring3Mesh = new THREE.Mesh(ring3Geo, ring3Mat);
    ring3Mesh.rotation.set(0.28, 0.55, Math.PI / 4);
    rootStage.add(ring3Mesh);
    disposableGeometries.push(ring3Geo);
    disposableMaterials.push(ring3Mat);

    // 8. Cosmic Starlight Particle Halo
    const pCount = 120;
    const pPositions = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      const ang = (i / pCount) * Math.PI * 2 + (i % 7) * 0.32;
      const rad = 2.45 + ((i * 19) % 100) * 0.012;
      pPositions[i * 3] = Math.cos(ang) * rad;
      pPositions[i * 3 + 1] = (((i * 29) % 100) - 50) * 0.04;
      pPositions[i * 3 + 2] = Math.sin(ang) * rad;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: '#BAE6FD',
      size: 0.04,
      transparent: true,
      opacity: 0.68,
      sizeAttenuation: true,
      depthWrite: false,
    });
    const particleSystem = new THREE.Points(particleGeo, particleMat);
    rootStage.add(particleSystem);
    disposableGeometries.push(particleGeo);
    disposableMaterials.push(particleMat);

    // 9. Sleek Multi-Tier Brushed Chrome-Cyan Holographic Pedestal
    const pedestalGroup = new THREE.Group();
    pedestalGroup.position.set(0, -2.06, 0);
    rootStage.add(pedestalGroup);

    const addPart = (
      geo: THREE.BufferGeometry,
      mat: THREE.Material,
      y: number,
      rx = 0
    ) => {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(0, y, 0);
      if (rx) mesh.rotation.x = rx;
      pedestalGroup.add(mesh);
      disposableGeometries.push(geo);
      disposableMaterials.push(mat);
      return mesh;
    };

    // Soft radial feathered base glow (zero hard dark circle edge)
    const glowDiscCanvas = document.createElement('canvas');
    glowDiscCanvas.width = 256;
    glowDiscCanvas.height = 256;
    const gCtx = glowDiscCanvas.getContext('2d');
    if (gCtx) {
      const rGrad = gCtx.createRadialGradient(128, 128, 18, 128, 128, 128);
      rGrad.addColorStop(0, 'rgba(56, 189, 248, 0.45)');
      rGrad.addColorStop(0.55, 'rgba(13, 40, 92, 0.35)');
      rGrad.addColorStop(1, 'rgba(5, 20, 48, 0)');
      gCtx.fillStyle = rGrad;
      gCtx.fillRect(0, 0, 256, 256);
    }
    const pedestalGlowTex = new THREE.CanvasTexture(glowDiscCanvas);
    const softPadMat = new THREE.MeshBasicMaterial({
      map: pedestalGlowTex,
      transparent: true,
      depthWrite: false,
    });
    addPart(new THREE.CircleGeometry(2.85, 64), softPadMat, -0.18, -Math.PI / 2);

    addPart(
      new THREE.CylinderGeometry(2.18, 2.46, 0.14, 72),
      new THREE.MeshStandardMaterial({ color: '#6186BC', metalness: 0.86, roughness: 0.22 }),
      -0.09
    );
    addPart(
      new THREE.CylinderGeometry(1.94, 2.14, 0.08, 72),
      new THREE.MeshStandardMaterial({ color: '#17386E', metalness: 0.88, roughness: 0.2 }),
      -0.01
    );
    addPart(
      new THREE.CylinderGeometry(1.72, 1.9, 0.08, 72),
      new THREE.MeshStandardMaterial({ color: '#9CC0EB', metalness: 0.9, roughness: 0.16 }),
      0.05
    );
    addPart(
      new THREE.TorusGeometry(1.74, 0.028, 16, 112),
      new THREE.MeshBasicMaterial({ color: '#E8F6FF', transparent: true, opacity: 0.98 }),
      0.09,
      Math.PI / 2
    );
    addPart(
      new THREE.TorusGeometry(2.04, 0.032, 16, 112),
      new THREE.MeshBasicMaterial({ color: '#67D4FF', transparent: true, opacity: 0.92 }),
      0.02,
      Math.PI / 2
    );
    addPart(
      new THREE.TorusGeometry(2.34, 0.024, 16, 112),
      new THREE.MeshBasicMaterial({ color: '#93E2FF', transparent: true, opacity: 0.78 }),
      -0.06,
      Math.PI / 2
    );
    const padRing = addPart(
      new THREE.RingGeometry(1.12, 1.64, 56, 1, 0, Math.PI * 1.65),
      new THREE.MeshBasicMaterial({
        color: '#7DD3FC',
        transparent: true,
        opacity: 0.5,
        side: THREE.DoubleSide,
      }),
      0.1,
      -Math.PI / 2
    );
    addPart(
      new THREE.CylinderGeometry(1.9, 1.56, 0.94, 56, 1, true),
      new THREE.MeshBasicMaterial({
        color: '#60B8FF',
        transparent: true,
        opacity: 0.17,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
      0.56
    );

    // Interactive Drag, Pointer Parallax & Hub Raycasting
    const pointerNdc = new THREE.Vector2(0, 0);
    const pointerParallax = { x: 0, y: 0 };
    const dragState = { isDragging: false, lastX: 0, lastY: 0, vx: 0, vy: 0, movedDist: 0 };
    const raycaster = new THREE.Raycaster();
    let activeHoverIdx: number | null = null;

    const updateHubHover = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      pointerParallax.x = pointerNdc.x;
      pointerParallax.y = -pointerNdc.y;

      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(hubTargets.map((h) => h.mesh), false);
      const hitIdx = hits[0]?.object?.userData?.hubIndex ?? null;

      if (hitIdx !== activeHoverIdx) {
        activeHoverIdx = hitIdx;
        setHoveredHub(hitIdx !== null ? GLOBAL_HUBS[hitIdx] : null);
        hubTargets.forEach((item, idx) => {
          const isH = idx === hitIdx;
          item.mesh.scale.setScalar(isH ? 1.65 : 1);
          item.halo.scale.setScalar(isH ? 1.7 : 1);
        });
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      dragState.isDragging = true;
      dragState.lastX = e.clientX;
      dragState.lastY = e.clientY;
      dragState.movedDist = 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      updateHubHover(e.clientX, e.clientY);
      if (dragState.isDragging) {
        const dx = e.clientX - dragState.lastX;
        const dy = e.clientY - dragState.lastY;
        dragState.vx = dx * 0.008;
        dragState.vy = dy * 0.006;
        dragState.movedDist += Math.hypot(dx, dy);
        dragState.lastX = e.clientX;
        dragState.lastY = e.clientY;
      }
    };

    const onPointerUp = () => {
      if (dragState.movedDist < 6 && activeHoverIdx !== null) {
        const chosen = GLOBAL_HUBS[activeHoverIdx];
        router.push(`/explore?country=${encodeURIComponent(chosen.country)}`);
      }
      dragState.isDragging = false;
    };

    const onPointerLeave = () => {
      dragState.isDragging = false;
      pointerParallax.x = 0;
      pointerParallax.y = 0;
      activeHoverIdx = null;
      setHoveredHub(null);
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointerleave', onPointerLeave);

    // Resize & Visibility Observer
    let isVisible = true;
    const visObserver =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              isVisible = entries[0]?.isIntersecting ?? true;
            },
            { threshold: 0.05 }
          )
        : null;
    visObserver?.observe(container);

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver((entries) => {
            const rect = entries[0]?.contentRect;
            if (!rect || rect.width < 10 || rect.height < 10) return;
            camera.aspect = rect.width / rect.height;
            camera.updateProjectionMatrix();
            renderer.setSize(rect.width, rect.height);
          })
        : null;
    resizeObserver?.observe(container);

    // Main Render & Animation Loop
    let rafId = 0;
    let lastTime = performance.now();
    const startTime = lastTime;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      if (!isVisible) {
        lastTime = now;
        return;
      }

      const delta = Math.min(0.05, (now - lastTime) / 1000);
      const elapsed = (now - startTime) / 1000;
      lastTime = now;

      if (dragState.vx !== 0 || dragState.vy !== 0) {
        globeGroup.rotation.y += dragState.vx;
        globeGroup.rotation.x = THREE.MathUtils.clamp(globeGroup.rotation.x + dragState.vy, -0.65, 0.65);
        dragState.vx *= 0.86;
        dragState.vy *= 0.86;
        if (Math.abs(dragState.vx) < 0.0004) dragState.vx = 0;
        if (Math.abs(dragState.vy) < 0.0004) dragState.vy = 0;
      }

      if (!reducedMotion) {
        if (!dragState.isDragging) {
          globeGroup.rotation.y += delta * 0.12;
          const targetX = 0.16 + pointerParallax.y * 0.12;
          const targetZ = -pointerParallax.x * 0.06;
          globeGroup.rotation.x = THREE.MathUtils.lerp(globeGroup.rotation.x, targetX, 0.04);
          globeGroup.rotation.z = THREE.MathUtils.lerp(globeGroup.rotation.z, targetZ, 0.04);
        }

        cloudMesh.rotation.y += delta * 0.032;
        gridMesh.rotation.y -= delta * 0.03;
        ring1Mesh.rotation.z += delta * 0.18;
        ring2Mesh.rotation.z -= delta * 0.14;
        ring3Mesh.rotation.y += delta * 0.15;
        padRing.rotation.z += delta * 0.35;
        particleSystem.rotation.y += delta * 0.06;

        const a1 = elapsed * 0.78;
        satOne.position.set(Math.cos(a1) * 2.68, Math.sin(a1) * 2.68, 0);

        const a2 = -elapsed * 0.6 + 2.2;
        satTwo.position.set(Math.cos(a2) * 2.48, Math.sin(a2) * 2.48, 0);

        connectionArcs.forEach((arc, idx) => {
          const progress = (elapsed * 0.35 + idx * 0.14) % 1;
          arc.pulse.position.copy(arc.curve.getPoint(progress));
        });
      }

      renderer.render(scene, camera);
    };

    // Draw initial frame synchronously so SSR/instant screenshots capture immediately
    renderer.render(scene, camera);
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      visObserver?.disconnect();
      resizeObserver?.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('webglcontextlost', handleContextLost);

      disposableGeometries.forEach((g) => g.dispose());
      disposableMaterials.forEach((m) => m.dispose());
      proceduralTextures.diffuseMap.dispose();
      proceduralTextures.emissiveMap.dispose();
      cloudTexture.dispose();
      pedestalGlowTex.dispose();
      if (loadedEarthMap) loadedEarthMap.dispose();
      renderer.dispose();
    };
  }, [reducedMotion, onWebglError, router]);

  return (
    <div
      ref={hostRef}
      title="Drag to rotate the 3D Earth or click any global hub"
      className={`relative h-full w-full ${hoveredHub ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'}`}
    >
      {hoveredHub && (
        <div className="pointer-events-none absolute bottom-3 left-1/2 z-30 -translate-x-1/2">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/60 bg-[#0A1E46]/90 px-4 py-1.5 text-xs font-semibold text-white shadow-lg backdrop-blur-md">
            <Globe className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
            <span>
              {hoveredHub.name}, {hoveredHub.country}
            </span>
            <span className="text-cyan-300">· Explore Hub</span>
          </div>
        </div>
      )}
    </div>
  );
}
