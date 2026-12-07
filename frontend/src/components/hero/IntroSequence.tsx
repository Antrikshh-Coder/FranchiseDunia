'use client';

import { ArrowRight, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  createProceduralEarthTextures,
  GLOBAL_HUBS,
  latLonToVector3,
} from '@/components/3d/earthTextures';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

interface IntroSequenceProps {
  forceOpen?: boolean;
  onComplete?: () => void;
  onActiveChange?: (active: boolean) => void;
}

const INTRO_ARC_PAIRS: Array<[number, number]> = [
  [0, 2],
  [2, 4],
  [4, 5],
  [5, 6],
  [6, 7],
  [1, 3],
];

export function IntroSequence({
  forceOpen = false,
  onComplete,
  onActiveChange,
}: IntroSequenceProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const onActiveRef = useRef(onActiveChange);
  onActiveRef.current = onActiveChange;
  const [visible, setVisible] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);
  const [stage, setStage] = useState<1 | 2 | 3 | 4 | 5 | 6>(1);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const stopAmbientAudio = useCallback(() => {
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setSoundEnabled(false);
  }, []);

  const toggleAmbientSound = () => {
    if (soundEnabled) {
      stopAmbientAudio();
      return;
    }
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(0.085, ctx.currentTime + 0.6);
      master.connect(ctx.destination);

      const freqs = [130.81, 196.0, 246.94, 293.66];
      freqs.forEach((f) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, ctx.currentTime);
        osc.connect(master);
        osc.start();
      });

      audioCtxRef.current = ctx;
      setSoundEnabled(true);
    } catch {
      setSoundEnabled(false);
    }
  };

  const handleClose = useCallback(() => {
    setFadingOut(true);
    onActiveRef.current?.(false);
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.setItem('fd_intro_seen', '1');
      } catch {
        // ignore storage errors
      }
    }
    window.setTimeout(() => {
      stopAmbientAudio();
      setVisible(false);
      setFadingOut(false);
      onCompleteRef.current?.();
    }, 680);
  }, [stopAmbientAudio]);

  // Sequence timer progression
  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') {
      onActiveRef.current?.(false);
      return;
    }
    if (!forceOpen) {
      try {
        if (window.sessionStorage.getItem('fd_intro_seen') === '1') {
          onActiveRef.current?.(false);
          return;
        }
      } catch {
        // ignore
      }
    }

    onActiveRef.current?.(true);
    setStage(1);
    setFadingOut(false);
    setVisible(true);

    const timers = [
      window.setTimeout(() => setStage(2), 380),
      window.setTimeout(() => setStage(3), 1050),
      window.setTimeout(() => setStage(4), 1750),
      window.setTimeout(() => setStage(5), 2450),
      window.setTimeout(() => setStage(6), 3150),
      window.setTimeout(() => handleClose(), 5000),
    ];

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      stopAmbientAudio();
    };
  }, [forceOpen, prefersReducedMotion, handleClose, stopAmbientAudio]);

  // Native Three.js 3D WebGL intro animation (Zero React-Three fragility)
  useEffect(() => {
    if (!visible) return;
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
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="FranchiseDunia Cinematic Introduction"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-end overflow-hidden bg-[#030A1C] pb-12 text-white transition-opacity duration-700 sm:pb-16 ${
        fadingOut ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Horizon Luminous Blue Horizon Glow */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-[-25%] h-[68%] rounded-[100%] transition-opacity duration-1000"
        style={{
          background:
            'radial-gradient(ellipse at 50% 0%, rgba(56, 189, 248, 0.34) 0%, rgba(15, 78, 199, 0.16) 44%, rgba(3, 10, 28, 0) 76%)',
          opacity: stage >= 1 ? 1 : 0.2,
        }}
        aria-hidden="true"
      />

      {/* Fullscreen Live 3D WebGL Starfield & Earth Stage */}
      <div ref={canvasHostRef} className="pointer-events-none absolute inset-0" />

      {/* Top Controls: Audio & Skip Intro */}
      <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-5 py-5 sm:px-8">
        <button
          type="button"
          onClick={toggleAmbientSound}
          className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-sky-100 backdrop-blur-md transition hover:border-cyan-300/60 hover:bg-white/10"
        >
          {soundEnabled ? (
            <>
              <Volume2 className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
              Ambient Audio On
            </>
          ) : (
            <>
              <VolumeX className="h-3.5 w-3.5 text-slate-300" aria-hidden="true" />
              Enable Audio
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleClose}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition hover:border-cyan-300 hover:bg-white/20"
        >
          Skip Intro
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Lower Brand Mark & Tagline Reveal floating cleanly beneath the 3D WebGL Earth */}
      <div className="relative z-10 flex flex-col items-center px-6 text-center">
        <div
          className="flex items-center gap-3 transition-all duration-700"
          style={{
            opacity: stage >= 5 ? 1 : 0,
            transform: stage >= 5 ? 'translateY(0) scale(1)' : 'translateY(14px) scale(0.95)',
          }}
        >
          <svg
            viewBox="0 0 38 36"
            className="h-10 w-10 shrink-0 drop-shadow-[0_0_20px_rgba(77,163,255,0.65)]"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M8 6.5C8 4.567 9.567 3 11.5 3H32.5C34.157 3 35.15 4.84 34.24 6.22L31.4 10.5C30.84 11.35 29.89 11.86 28.87 11.86H15.8L14.2 15.8H8V6.5Z"
              fill="#60B8FF"
            />
            <path
              d="M8 15.2H26.4C28.02 15.2 29.02 16.96 28.18 18.35L26.1 21.8C25.55 22.71 24.57 23.26 23.51 23.26H15.2L13.1 31.4C12.76 32.73 11.56 33.66 10.19 33.66H8.9C7.3 33.66 6 32.36 6 30.76V17.2C6 16.095 6.895 15.2 8 15.2Z"
              fill="#2563EB"
            />
          </svg>
          <span className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            <span className="text-white">Franchise</span>
            <span className="text-cyan-300">Dunia</span>
          </span>
        </div>

        <div
          className="mt-3 max-w-xl transition-all duration-700"
          style={{
            opacity: stage >= 6 ? 1 : 0,
            transform: stage >= 6 ? 'translateY(0)' : 'translateY(10px)',
          }}
        >
          <p className="inline-flex items-center gap-1.5 rounded-full border border-cyan-300/25 bg-white/5 px-3.5 py-1 text-xs font-medium text-cyan-200 backdrop-blur-sm">
            <Sparkles className="h-3 w-3 text-cyan-300" aria-hidden="true" />
            Global Business Opportunity & Networking Ecosystem
          </p>
          <h2 className="mt-2.5 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Discover Opportunities.{' '}
            <span className="text-[#60B8FF]">Build Your Future.</span>
          </h2>
        </div>
      </div>
    </div>
  );
}
