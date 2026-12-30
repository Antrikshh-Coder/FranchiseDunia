'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  createProceduralEarthTextures,
  GLOBAL_HUBS,
  latLonToVector3,
} from '@/components/3d/earthTextures';

const INTRO_ARC_PAIRS: Array<[number, number]> = [
  [0, 2],
  [2, 4],
  [4, 5],
  [5, 6],
  [6, 7],
  [1, 3],
];

/** The 3D earth, arcs and stars behind the intro. Loaded on demand by IntroSequence. */
export default function IntroGlobeCanvas() {
  const canvasHostRef = useRef<HTMLDivElement>(null);

  // Native Three.js 3D WebGL intro animation (Zero React-Three fragility)
  useEffect(() => {
    const container = canvasHostRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    const w = Math.max(container.clientWidth || window.innerWidth, 320);
    const h = Math.max(container.clientHeight || window.innerHeight, 320);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 100);
    camera.position.set(0, 0.12, 8.2);

    scene.add(new THREE.AmbientLight('#93C5FD', 1.4));
    const dirLight = new THREE.DirectionalLight('#FFFFFF', 2.8);
    dirLight.position.set(5, 4, 6);
    scene.add(dirLight);
    const rimLight = new THREE.PointLight('#38BDF8', 3.4, 24);
    rimLight.position.set(-4, -2, 4);
    scene.add(rimLight);

    const earthGroup = new THREE.Group();
    earthGroup.position.set(0, 0.42, 0);
    earthGroup.scale.setScalar(0.75);
    scene.add(earthGroup);

    const R = 1.62;
    const proc = createProceduralEarthTextures();
    const earthGeo = new THREE.SphereGeometry(R, 56, 56);
    const earthMat = new THREE.MeshStandardMaterial({
      map: proc.diffuseMap,
      emissiveMap: proc.emissiveMap,
      emissive: new THREE.Color('#78B8FF'),
      emissiveIntensity: 1.15,
      roughness: 0.34,
      metalness: 0.2,
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    earthGroup.add(earthMesh);

    let loadedTex: THREE.Texture | null = null;
    new THREE.TextureLoader().load('/textures/earth-equirectangular.jpg', (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      loadedTex = tex;
      earthMat.map = tex;
      earthMat.emissiveMap = tex;
      earthMat.needsUpdate = true;
    });

    // Atmospheric Fresnel Glow
    const atmoGeo = new THREE.SphereGeometry(R * 1.16, 40, 40);
    const atmoMat = new THREE.ShaderMaterial({
      uniforms: { glowColor: { value: new THREE.Color('#60C5FF') } },
      vertexShader: `
        varying vec3 vNormal; varying vec3 vViewPos;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mv.xyz;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 glowColor; varying vec3 vNormal; varying vec3 vViewPos;
        void main() {
          float f = pow(1.0 - max(0.0, dot(vNormal, normalize(vViewPos))), 2.1);
          gl_FragColor = vec4(glowColor, f * 1.1);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      depthWrite: false,
    });
    earthGroup.add(new THREE.Mesh(atmoGeo, atmoMat));

    // Glowing Global Arcs + Hub Beacons
    const hubPos = GLOBAL_HUBS.map((hb) => latLonToVector3(hb.lat, hb.lon, R + 0.025));
    const hubGeo = new THREE.SphereGeometry(0.042, 10, 10);
    const hubMat = new THREE.MeshBasicMaterial({ color: '#FFE08A' });
    hubPos.forEach((p) => {
      const m = new THREE.Mesh(hubGeo, hubMat);
      m.position.copy(p);
      earthGroup.add(m);
    });

    const disposables: Array<{ dispose: () => void }> = [
      earthGeo,
      earthMat,
      atmoGeo,
      atmoMat,
      hubGeo,
      hubMat,
      proc.diffuseMap,
      proc.emissiveMap,
    ];

    const arcPulses: Array<{ curve: THREE.QuadraticBezierCurve3; mesh: THREE.Mesh }> = [];
    const pulseGeo = new THREE.SphereGeometry(0.04, 8, 8);
    const pulseMat = new THREE.MeshBasicMaterial({ color: '#FFFFFF' });
    disposables.push(pulseGeo, pulseMat);

    INTRO_ARC_PAIRS.forEach(([a, b]) => {
      const s = hubPos[a];
      const e = hubPos[b];
      const mid = s.clone().add(e).multiplyScalar(0.5);
      mid.normalize().multiplyScalar(R + 0.28 + s.distanceTo(e) * 0.18);
      const curve = new THREE.QuadraticBezierCurve3(s, mid, e);
      const tGeo = new THREE.TubeGeometry(curve, 32, 0.011, 8, false);
      const tMat = new THREE.MeshBasicMaterial({ color: '#BAE6FD', transparent: true, opacity: 0.85 });
      disposables.push(tGeo, tMat);
      earthGroup.add(new THREE.Mesh(tGeo, tMat));

      const pMesh = new THREE.Mesh(pulseGeo, pulseMat);
      earthGroup.add(pMesh);
      arcPulses.push({ curve, mesh: pMesh });
    });

    // Sweeping Orbital Hologram Rings
    const ring1Geo = new THREE.TorusGeometry(2.26, 0.018, 14, 128);
    const ring1Mat = new THREE.MeshBasicMaterial({ color: '#E0F4FF', transparent: true, opacity: 0.88 });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.rotation.set(Math.PI / 2.28, -0.18, 0);
    earthGroup.add(ring1);

    const ring2Geo = new THREE.TorusGeometry(2.05, 0.012, 12, 128);
    const ring2Mat = new THREE.MeshBasicMaterial({ color: '#38BDF8', transparent: true, opacity: 0.65 });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.set(Math.PI / 2.5, 0.36, 0.2);
    earthGroup.add(ring2);
    disposables.push(ring1Geo, ring1Mat, ring2Geo, ring2Mat);

    // 3D Starlight Warp Particles
    const starCount = 260;
    const starCoords = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starCoords[i * 3] = (((i * 73) % 100) / 100 - 0.5) * 18;
      starCoords[i * 3 + 1] = (((i * 41) % 100) / 100 - 0.5) * 11;
      starCoords[i * 3 + 2] = -(((i * 29) % 100) / 100) * 16 + 4;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starCoords, 3));
    const starMat = new THREE.PointsMaterial({
      color: '#BAE6FD',
      size: 0.048,
      transparent: true,
      opacity: 0.78,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);
    disposables.push(starGeo, starMat);

    const handleResize = () => {
      if (!container || !renderer) return;
      const rw = Math.max(container.clientWidth, 320);
      const rh = Math.max(container.clientHeight, 320);
      camera.aspect = rw / rh;
      camera.updateProjectionMatrix();
      renderer.setSize(rw, rh);
    };
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    const startMs = performance.now();

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const t = (now - startMs) / 1000;

      // Smooth cinematic camera fly-in (8.2 -> 5.95)
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, 5.95, 0.035);
      const targetScale = THREE.MathUtils.lerp(earthGroup.scale.x, 1.0, 0.05);
      earthGroup.scale.setScalar(targetScale);

      earthGroup.rotation.y = -0.5 + t * 0.26;
      earthGroup.rotation.x = 0.16;
      ring1.rotation.z = t * 0.25;
      ring2.rotation.z = -t * 0.18;
      stars.rotation.z = t * 0.015;

      arcPulses.forEach((p, idx) => {
        const pr = (t * 0.45 + idx * 0.16) % 1;
        p.mesh.position.copy(p.curve.getPoint(pr));
      });

      renderer?.render(scene, camera);
    };

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      disposables.forEach((d) => d.dispose());
      if (loadedTex) loadedTex.dispose();
      renderer?.dispose();
    };
  }, []);

  return <div ref={canvasHostRef} className="pointer-events-none absolute inset-0" />;
}
