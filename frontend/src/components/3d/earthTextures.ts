import * as THREE from 'three';

type LatLon = [number, number];

// Simplified recognizable world landmass polygons [lon, lat] for procedural Earth rendering
const CONTINENT_POLYGONS: LatLon[][] = [
  // North America
  [
    [-168, 65], [-160, 71], [-140, 70], [-125, 72], [-95, 74], [-78, 70],
    [-64, 62], [-55, 52], [-66, 44], [-75, 35], [-81, 25], [-83, 29],
    [-90, 29], [-97, 26], [-96, 19], [-87, 21], [-83, 10], [-78, 8],
    [-85, 11], [-94, 15], [-105, 20], [-112, 31], [-122, 37], [-125, 48],
    [-136, 58], [-152, 60], [-165, 61],
  ],
  // Greenland
  [
    [-55, 60], [-42, 60], [-22, 70], [-18, 81], [-48, 83], [-68, 76], [-56, 68],
  ],
  // South America
  [
    [-79, 9], [-72, 12], [-61, 10], [-50, 1], [-35, -6], [-39, -15],
    [-44, -23], [-52, -33], [-62, -41], [-67, -54], [-74, -52], [-73, -40],
    [-71, -28], [-77, -12], [-81, -5], [-79, 2],
  ],
  // Europe
  [
    [-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [8, 54], [6, 61],
    [18, 69], [30, 70], [42, 67], [58, 68], [60, 55], [46, 46], [36, 45],
    [29, 41], [24, 38], [16, 38], [12, 43], [5, 43], [0, 38], [-5, 36],
  ],
  // UK & Ireland
  [
    [-6, 50], [1, 51], [0, 56], [-5, 58], [-8, 54],
  ],
  // Africa
  [
    [-17, 15], [-13, 28], [-6, 36], [10, 37], [12, 33], [25, 32], [33, 31],
    [40, 18], [51, 12], [49, 4], [41, -2], [40, -14], [35, -25], [28, -33],
    [18, -35], [14, -22], [12, -6], [9, 4], [-2, 5], [-14, 10],
  ],
  // Madagascar
  [
    [44, -25], [47, -25], [50, -15], [48, -12], [44, -18],
  ],
  // Asia & Middle East
  [
    [27, 41], [36, 37], [35, 31], [43, 13], [55, 22], [62, 25], [68, 23],
    [77, 8], [82, 16], [89, 22], [97, 16], [103, 2], [105, 10], [109, 14],
    [108, 21], [117, 23], [122, 31], [120, 39], [129, 35], [131, 43],
    [141, 53], [158, 60], [176, 66], [165, 70], [130, 72], [95, 76],
    [70, 72], [58, 68], [56, 50], [46, 43], [38, 44],
  ],
  // Japan
  [
    [130, 31], [135, 34], [140, 36], [144, 44], [141, 45], [136, 38], [130, 34],
  ],
  // Indonesia / Borneo / Sumatra
  [
    [95, 5], [104, -5], [115, -8], [118, -2], [116, 4], [109, 1], [102, 2],
  ],
  // Australia
  [
    [114, -22], [122, -17], [131, -12], [137, -15], [143, -11], [150, -21],
    [153, -28], [149, -37], [140, -38], [132, -32], [122, -34], [115, -34],
  ],
  // New Zealand
  [
    [167, -46], [173, -41], [178, -37], [174, -35], [170, -42],
  ],
];

export interface HubCoordinate {
  name: string;
  country: string;
  lat: number;
  lon: number;
}

export const GLOBAL_HUBS: HubCoordinate[] = [
  { name: 'New York', country: 'United States', lat: 40.71, lon: -74.01 },
  { name: 'Toronto', country: 'Canada', lat: 43.65, lon: -79.38 },
  { name: 'London', country: 'United Kingdom', lat: 51.51, lon: -0.13 },
  { name: 'Frankfurt', country: 'Germany', lat: 50.11, lon: 8.68 },
  { name: 'Dubai', country: 'United Arab Emirates', lat: 25.2, lon: 55.27 },
  { name: 'Mumbai', country: 'India', lat: 19.07, lon: 72.88 },
  { name: 'Singapore', country: 'Singapore', lat: 1.35, lon: 103.82 },
  { name: 'Tokyo', country: 'Japan', lat: 35.68, lon: 139.69 },
  { name: 'Sydney', country: 'Australia', lat: -33.87, lon: 151.21 },
  { name: 'São Paulo', country: 'Brazil', lat: -23.55, lon: -46.63 },
  { name: 'Johannesburg', country: 'South Africa', lat: -26.2, lon: 28.04 },
  { name: 'Nairobi', country: 'Kenya', lat: -1.29, lon: 36.82 },
];

export function latLonToVector3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

function lonToX(lon: number, width: number): number {
  return ((lon + 180) / 360) * width;
}

function latToY(lat: number, height: number): number {
  return ((90 - lat) / 180) * height;
}

export function createProceduralEarthTextures(): {
  diffuseMap: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
} {
  const width = 1024;
  const height = 512;

  // 1. Diffuse ocean + continent map
  const diffuseCanvas = document.createElement('canvas');
  diffuseCanvas.width = width;
  diffuseCanvas.height = height;
  const dCtx = diffuseCanvas.getContext('2d');

  // 2. Emissive city-light night cluster map
  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = width;
  emissiveCanvas.height = height;
  const eCtx = emissiveCanvas.getContext('2d');

  if (dCtx && eCtx) {
    // Deep ocean gradient
    const oceanGrad = dCtx.createLinearGradient(0, 0, 0, height);
    oceanGrad.addColorStop(0, '#09245A');
    oceanGrad.addColorStop(0.5, '#0F46A6');
    oceanGrad.addColorStop(1, '#071D4B');
    dCtx.fillStyle = oceanGrad;
    dCtx.fillRect(0, 0, width, height);

    // Subtle oceanic latitude/longitude grid
    dCtx.strokeStyle = 'rgba(125, 211, 252, 0.08)';
    dCtx.lineWidth = 1;
    for (let lon = -150; lon <= 150; lon += 30) {
      const x = lonToX(lon, width);
      dCtx.beginPath();
      dCtx.moveTo(x, 0);
      dCtx.lineTo(x, height);
      dCtx.stroke();
    }
    for (let lat = -60; lat <= 60; lat += 30) {
      const y = latToY(lat, height);
      dCtx.beginPath();
      dCtx.moveTo(0, y);
      dCtx.lineTo(width, y);
      dCtx.stroke();
    }

    // Black base for emissive map
    eCtx.fillStyle = '#000000';
    eCtx.fillRect(0, 0, width, height);

    // Draw landmass polygons
    for (const poly of CONTINENT_POLYGONS) {
      dCtx.beginPath();
      poly.forEach(([lon, lat], idx) => {
        const x = lonToX(lon, width);
        const y = latToY(lat, height);
        if (idx === 0) dCtx.moveTo(x, y);
        else dCtx.lineTo(x, y);
      });
      dCtx.closePath();

      dCtx.fillStyle = '#0B2354';
      dCtx.fill();
      dCtx.strokeStyle = 'rgba(77, 163, 255, 0.72)';
      dCtx.lineWidth = 2;
      dCtx.stroke();

      // Subtle glowing coastal rim on emissive texture
      eCtx.beginPath();
      poly.forEach(([lon, lat], idx) => {
        const x = lonToX(lon, width);
        const y = latToY(lat, height);
        if (idx === 0) eCtx.moveTo(x, y);
        else eCtx.lineTo(x, y);
      });
      eCtx.closePath();
      eCtx.strokeStyle = 'rgba(29, 122, 252, 0.35)';
      eCtx.lineWidth = 1.6;
      eCtx.stroke();
    }

    // Paint warm golden & cyan city-light clusters around global commerce hubs
    GLOBAL_HUBS.forEach((hub, index) => {
      const cx = lonToX(hub.lon, width);
      const cy = latToY(hub.lat, height);

      // Primary city glow
      const glow = eCtx.createRadialGradient(cx, cy, 1, cx, cy, 24);
      glow.addColorStop(0, 'rgba(255, 224, 150, 0.95)');
      glow.addColorStop(0.3, 'rgba(255, 179, 71, 0.55)');
      glow.addColorStop(0.7, 'rgba(77, 163, 255, 0.18)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      eCtx.fillStyle = glow;
      eCtx.beginPath();
      eCtx.arc(cx, cy, 24, 0, Math.PI * 2);
      eCtx.fill();

      // Secondary urban micro-dots using deterministic offsets
      for (let i = 0; i < 14; i++) {
        const angle = ((index * 17 + i * 47) % 360) * (Math.PI / 180);
        const dist = 4 + ((index * 11 + i * 7) % 20);
        const px = cx + Math.cos(angle) * dist;
        const py = cy + Math.sin(angle) * (dist * 0.65);
        eCtx.fillStyle = i % 3 === 0 ? 'rgba(125, 211, 252, 0.8)' : 'rgba(255, 216, 130, 0.85)';
        eCtx.beginPath();
        eCtx.arc(px, py, i % 4 === 0 ? 1.8 : 1.1, 0, Math.PI * 2);
        eCtx.fill();
      }
    });
  }

  const diffuseMap = new THREE.CanvasTexture(diffuseCanvas);
  diffuseMap.colorSpace = THREE.SRGBColorSpace;
  diffuseMap.needsUpdate = true;

  const emissiveMap = new THREE.CanvasTexture(emissiveCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.needsUpdate = true;

  return { diffuseMap, emissiveMap };
}

export function createProceduralCloudTexture(): THREE.CanvasTexture {
  const width = 512;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, width, height);
    // Subtle deterministic atmospheric cloud wisps
    for (let i = 0; i < 48; i++) {
      const cx = ((i * 73 + 29) % width);
      const cy = 24 + ((i * 41) % (height - 48));
      const rx = 26 + ((i * 19) % 44);
      const ry = 7 + ((i * 11) % 14);
      const grad = ctx.createRadialGradient(cx, cy, 1, cx, cy, rx);
      grad.addColorStop(0, 'rgba(224, 244, 255, 0.22)');
      grad.addColorStop(0.55, 'rgba(186, 230, 253, 0.08)');
      grad.addColorStop(1, 'rgba(224, 244, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, (i % 5) * 0.14, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const cloudMap = new THREE.CanvasTexture(canvas);
  cloudMap.colorSpace = THREE.SRGBColorSpace;
  cloudMap.needsUpdate = true;
  return cloudMap;
}
