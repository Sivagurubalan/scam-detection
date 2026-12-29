import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';

interface ThreeBackgroundProps {
  isAnalyzing?: boolean;
  enabled?: boolean;
  density?: 'low' | 'medium' | 'high';
  scrollProgressRef?: React.MutableRefObject<number>;
  mode?: 'hero' | 'subpage';
}

function createShieldShape(scale = 1): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, 2.25 * scale);
  s.bezierCurveTo(0.85 * scale, 2.12 * scale, 1.55 * scale, 1.88 * scale, 1.82 * scale, 1.72 * scale);
  s.lineTo(1.88 * scale, 0.25 * scale);
  s.bezierCurveTo(1.84 * scale, -0.82 * scale, 1.15 * scale, -1.78 * scale, 0, -2.5 * scale);
  s.bezierCurveTo(-1.15 * scale, -1.78 * scale, -1.84 * scale, -0.82 * scale, -1.88 * scale, 0.25 * scale);
  s.lineTo(-1.82 * scale, 1.72 * scale);
  s.bezierCurveTo(-1.55 * scale, 1.88 * scale, -0.85 * scale, 2.12 * scale, 0, 2.25 * scale);
  return s;
}

function createShieldPath(scale = 1): THREE.Path {
  const p = new THREE.Path();
  p.moveTo(0, 2.25 * scale);
  p.bezierCurveTo(-0.85 * scale, 2.12 * scale, -1.55 * scale, 1.88 * scale, -1.82 * scale, 1.72 * scale);
  p.lineTo(-1.88 * scale, 0.25 * scale);
  p.bezierCurveTo(-1.84 * scale, -0.82 * scale, -1.15 * scale, -1.78 * scale, 0, -2.5 * scale);
  p.bezierCurveTo(1.15 * scale, -1.78 * scale, 1.84 * scale, -0.82 * scale, 1.88 * scale, 0.25 * scale);
  p.lineTo(1.82 * scale, 1.72 * scale);
  p.bezierCurveTo(1.55 * scale, 1.88 * scale, 0.85 * scale, 2.12 * scale, 0, 2.25 * scale);
  return p;
}

function createBrushedMetalMaps(maxAniso: number) {
  const size = 512;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const actx = albedoCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rctx = roughCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;

  const grad = actx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#1e2736');
  grad.addColorStop(0.5, '#2b3648');
  grad.addColorStop(1, '#18202d');
  actx.fillStyle = grad;
  actx.fillRect(0, 0, size, size);

  rctx.fillStyle = '#4c4c4c';
  rctx.fillRect(0, 0, size, size);

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  // Deterministic pseudo-random streaks for machined brushed titanium
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 650; i++) {
    const y = rand() * size;
    const len = 80 + rand() * 340;
    const x = rand() * (size - len * 0.4);
    const alpha = 0.025 + rand() * 0.055;
    const bright = rand() > 0.45 ? 215 : 15;

    actx.fillStyle = `rgba(${bright}, ${bright + 6}, ${bright + 14}, ${alpha})`;
    actx.fillRect(x, y, len, 1);

    const rv = Math.floor(62 + rand() * 58);
    rctx.fillStyle = `rgba(${rv},${rv},${rv},0.45)`;
    rctx.fillRect(x, y, len, 1);

    const bv = Math.floor(110 + rand() * 40);
    bctx.fillStyle = `rgba(${bv},${bv},${bv},0.35)`;
    bctx.fillRect(x, y, len, 1);
  }

  // Subtle etched security seam lines
  actx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
  actx.lineWidth = 1;
  actx.beginPath();
  actx.moveTo(size * 0.5, 0);
  actx.lineTo(size * 0.5, size);
  actx.stroke();

  const albedo = new THREE.CanvasTexture(albedoCanvas);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.wrapS = albedo.wrapT = THREE.RepeatWrapping;
  albedo.repeat.set(0.32, 0.32);
  albedo.anisotropy = maxAniso;

  const roughness = new THREE.CanvasTexture(roughCanvas);
  roughness.wrapS = roughness.wrapT = THREE.RepeatWrapping;
  roughness.repeat.set(0.32, 0.32);
  roughness.anisotropy = maxAniso;

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(0.32, 0.32);
  bump.anisotropy = maxAniso;

  return { albedo, roughness, bump };
}

function createArtifactTexture(kind: 'pdf' | 'email' | 'url', maxAniso: number): THREE.CanvasTexture {
  const w = 320;
  const h = 400;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#080e1a';
  ctx.fillRect(0, 0, w, h);

  // Subtle inner frame
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 10, w - 20, h - 20);

  // Header bar
  ctx.fillStyle = 'rgba(59, 130, 246, 0.12)';
  ctx.fillRect(10, 10, w - 20, 44);
  ctx.strokeStyle = 'rgba(59, 130, 246, 0.35)';
  ctx.beginPath();
  ctx.moveTo(10, 54);
  ctx.lineTo(w - 10, 54);
  ctx.stroke();

  ctx.fillStyle = '#93c5fd';
  ctx.font = '600 13px monospace';
  const label = kind === 'pdf' ? 'PDF // NOTICE.PDF' : kind === 'email' ? 'SMTP // SENDER.EML' : 'TLS // URI.CHECK';
  ctx.fillText(label, 24, 37);

  // Abstract document / email / URL skeleton lines
  for (let i = 0; i < 8; i++) {
    const y = 84 + i * 32;
    const isFlag = (kind === 'pdf' && i === 4) || (kind === 'email' && i === 2) || (kind === 'url' && i === 3);
    ctx.fillStyle = isFlag ? 'rgba(220, 38, 38, 0.24)' : 'rgba(148, 163, 184, 0.14)';
    const lw = isFlag ? w - 68 : i % 3 === 0 ? w - 120 : w - 76;
    ctx.fillRect(26, y, lw, isFlag ? 16 : 9);
    if (isFlag) {
      ctx.strokeStyle = 'rgba(220, 38, 38, 0.72)';
      ctx.lineWidth = 1.25;
      ctx.strokeRect(24, y - 3, lw + 4, 22);
    }
  }

  // Footer status bar
  ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.fillRect(24, h - 54, w - 48, 28);
  ctx.strokeStyle = 'rgba(59, 130, 246, 0.3)';
  ctx.strokeRect(24, h - 54, w - 48, 28);
  ctx.fillStyle = '#60a5fa';
  ctx.font = '500 11px monospace';
  ctx.fillText('INSPECTION LAYER READY', 36, h - 36);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

export const ThreeBackground: React.FC<ThreeBackgroundProps> = ({
  isAnalyzing = false,
  enabled = true,
  density = 'medium',
  scrollProgressRef,
  mode = 'hero',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const analyzingRef = useRef(isAnalyzing);
  const modeRef = useRef(mode);

  useEffect(() => {
    analyzingRef.current = isAnalyzing;
  }, [isAnalyzing]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !enabled) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const gl = renderer.getContext();
    let isSoftwareGl = false;
    try {
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      const unmasked = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : '';
      isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(String(unmasked));
    } catch {
      isSoftwareGl = false;
    }

    if (isSoftwareGl) {
      renderer.setPixelRatio(1);
    } else {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    }

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = false;
    container.appendChild(renderer.domElement);

    const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), isSoftwareGl ? 2 : 8);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#04060a');
    scene.fog = new THREE.FogExp2('#04060a', 0.044);

    // PBR Environment reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 80);
    camera.position.set(0, 0.15, 8.6);

    // Lighting — restrained 3-point metallic studio rig
    const hemiLight = new THREE.HemisphereLight('#3b5b8a', '#04060a', 0.55);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#f8fafc', 1.85);
    keyLight.position.set(4.5, 5.5, 6.0);
    scene.add(keyLight);

    const rimBlueLeft = new THREE.DirectionalLight('#3b82f6', 2.4);
    rimBlueLeft.position.set(-5.5, 2.2, -3.5);
    scene.add(rimBlueLeft);

    const rimBlueRight = new THREE.DirectionalLight('#60a5fa', 1.15);
    rimBlueRight.position.set(5.2, -2.6, -2.0);
    scene.add(rimBlueRight);

    const softboxes: THREE.RectAreaLight[] = [];
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const topSoft = new THREE.RectAreaLight('#e2e8f0', 2.1, 7.5, 1.8);
      topSoft.position.set(0, 5.0, 2.6);
      topSoft.lookAt(0, 0, 0);
      scene.add(topSoft);
      softboxes.push(topSoft);

      const sideSoft = new THREE.RectAreaLight('#3b82f6', 1.9, 1.4, 5.5);
      sideSoft.position.set(-4.8, 0.3, 1.8);
      sideSoft.lookAt(0, 0, 0);
      scene.add(sideSoft);
      softboxes.push(sideSoft);
    }

    // Disposable tracking lists
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    const maps = createBrushedMetalMaps(maxAniso);
    textures.push(maps.albedo, maps.roughness, maps.bump);

    // ─── Composite Metallic Security Shield ────────────────────────────────────
    const shieldRoot = new THREE.Group();
    scene.add(shieldRoot);

    const shieldTilt = new THREE.Group();
    shieldRoot.add(shieldTilt);

    // 1. Outer Beveled Titanium Armor Hull
    const outerShape = createShieldShape(1.0);
    const hullGeo = new THREE.ExtrudeGeometry(outerShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.11,
      bevelSegments: 4,
      curveSegments: 24,
    });
    hullGeo.center();
    geometries.push(hullGeo);

    const hullMat = new THREE.MeshPhysicalMaterial({
      color: '#475569',
      map: maps.albedo,
      roughnessMap: maps.roughness,
      bumpMap: maps.bump,
      bumpScale: 0.018,
      metalness: 0.9,
      roughness: 0.34,
      clearcoat: 0.28,
      clearcoatRoughness: 0.32,
      anisotropy: 0.55,
    });
    materials.push(hullMat);
    const hullMesh = new THREE.Mesh(hullGeo, hullMat);
    hullMesh.position.z = -0.04;
    shieldTilt.add(hullMesh);

    // 2. Machined Silver-Chrome Perimeter Bezel Frame
    const bezelShape = createShieldShape(1.06);
    bezelShape.holes.push(createShieldPath(0.88));
    const bezelGeo = new THREE.ExtrudeGeometry(bezelShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.04,
      bevelSegments: 3,
      curveSegments: 24,
    });
    bezelGeo.center();
    geometries.push(bezelGeo);

    const bezelMat = new THREE.MeshPhysicalMaterial({
      color: '#cbd5e1',
      metalness: 0.98,
      roughness: 0.15,
      clearcoat: 0.35,
      clearcoatRoughness: 0.18,
    });
    materials.push(bezelMat);
    const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
    bezelMesh.position.z = 0.18;
    shieldTilt.add(bezelMesh);

    // 3. Recessed Matte Obsidian Core Plate (high roughness delta for tactile contrast)
    const coreShape = createShieldShape(0.83);
    const coreGeo = new THREE.ExtrudeGeometry(coreShape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.03,
      bevelSegments: 2,
      curveSegments: 20,
    });
    coreGeo.center();
    geometries.push(coreGeo);

    const coreMat = new THREE.MeshStandardMaterial({
      color: '#0a101d',
      metalness: 0.38,
      roughness: 0.68,
    });
    materials.push(coreMat);
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreMesh.position.z = 0.18;
    shieldTilt.add(coreMesh);

    // 4. Precision Central Architectural Spine & Interlocking Chevron Ribs (echoes ScamShield mark)
    const spineMat = new THREE.MeshPhysicalMaterial({
      color: '#e2e8f0',
      metalness: 0.96,
      roughness: 0.2,
    });
    materials.push(spineMat);

    const accentBlueMat = new THREE.MeshStandardMaterial({
      color: '#1d4ed8',
      emissive: '#3b82f6',
      emissiveIntensity: 0.72,
      metalness: 0.65,
      roughness: 0.28,
    });
    materials.push(accentBlueMat);

    // Interlocking twin diamond ribbon centerpiece
    const barGeoA = new THREE.BoxGeometry(0.95, 0.24, 0.11);
    const barGeoB = new THREE.BoxGeometry(0.24, 0.66, 0.11);
    const trimGeo = new THREE.BoxGeometry(0.98, 0.045, 0.06);
    geometries.push(barGeoA, barGeoB, trimGeo);

    const emblemGroup = new THREE.Group();
    emblemGroup.position.set(0, 0.18, 0.27);
    emblemGroup.rotation.z = -Math.PI / 4;

    const topHook = new THREE.Mesh(barGeoA, spineMat);
    topHook.position.set(-0.08, 0.24, 0);
    const leftLeg = new THREE.Mesh(barGeoB, spineMat);
    leftLeg.position.set(-0.43, -0.02, 0.01);
    const bottomHook = new THREE.Mesh(barGeoA, spineMat);
    bottomHook.position.set(0.08, -0.24, 0);
    const rightLeg = new THREE.Mesh(barGeoB, spineMat);
    rightLeg.position.set(0.43, 0.02, 0.01);

    const coreTrim = new THREE.Mesh(trimGeo, accentBlueMat);
    coreTrim.position.set(0, 0, 0.045);

    emblemGroup.add(topHook, leftLeg, bottomHook, rightLeg, coreTrim);
    shieldTilt.add(emblemGroup);

    // Lower central spine fin
    const spineFinGeo = new THREE.BoxGeometry(0.09, 1.35, 0.09);
    geometries.push(spineFinGeo);
    const spineFin = new THREE.Mesh(spineFinGeo, bezelMat);
    spineFin.position.set(0, -1.16, 0.23);
    shieldTilt.add(spineFin);

    // Upper crest blade
    const crestGeo = new THREE.BoxGeometry(0.08, 0.72, 0.08);
    geometries.push(crestGeo);
    const crestFin = new THREE.Mesh(crestGeo, bezelMat);
    crestFin.position.set(0, 1.36, 0.23);
    shieldTilt.add(crestFin);

    // 5. Instanced Machined Titanium Fasteners along the perimeter bezel
    const rivetPositions: [number, number][] = [
      [0, 2.02],
      [-0.95, 1.82],
      [0.95, 1.82],
      [-1.7, 1.48],
      [1.7, 1.48],
      [-1.76, 0.55],
      [1.76, 0.55],
      [-1.65, -0.45],
      [1.65, -0.45],
      [-1.08, -1.42],
      [1.08, -1.42],
      [0, -2.26],
    ];
    const rivetGeo = new THREE.CylinderGeometry(0.042, 0.048, 0.09, 6);
    rivetGeo.rotateX(Math.PI / 2);
    geometries.push(rivetGeo);

    const rivetMat = new THREE.MeshStandardMaterial({
      color: '#94a3b8',
      metalness: 0.96,
      roughness: 0.26,
    });
    materials.push(rivetMat);

    const rivets = new THREE.InstancedMesh(rivetGeo, rivetMat, rivetPositions.length);
    const dummy = new THREE.Object3D();
    rivetPositions.forEach(([x, y], i) => {
      dummy.position.set(x, y, 0.305);
      dummy.rotation.set(0, 0, Math.PI / 6);
      dummy.updateMatrix();
      rivets.setMatrixAt(i, dummy.matrix);
    });
    rivets.instanceMatrix.needsUpdate = true;
    rivets.computeBoundingSphere();
    shieldTilt.add(rivets);

    // 6. Circular Scanning Rings (Scene 03 activation)
    const ringGroup = new THREE.Group();
    shieldRoot.add(ringGroup);

    const mainRingGeo = new THREE.TorusGeometry(3.02, 0.014, 12, 128);
    geometries.push(mainRingGeo);
    const mainRingMat = new THREE.MeshBasicMaterial({
      color: '#3b82f6',
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    });
    materials.push(mainRingMat);
    const mainRing = new THREE.Mesh(mainRingGeo, mainRingMat);
    ringGroup.add(mainRing);

    const arcGeoA = new THREE.TorusGeometry(3.26, 0.022, 8, 64, Math.PI * 0.42);
    geometries.push(arcGeoA);
    const arcMatA = new THREE.MeshBasicMaterial({
      color: '#60a5fa',
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    });
    materials.push(arcMatA);
    const arcA = new THREE.Mesh(arcGeoA, arcMatA);
    arcA.rotation.z = 0.4;
    ringGroup.add(arcA);

    const arcB = new THREE.Mesh(arcGeoA, arcMatA);
    arcB.rotation.z = Math.PI + 0.4;
    ringGroup.add(arcB);

    const innerTickRingGeo = new THREE.TorusGeometry(2.68, 0.008, 8, 96);
    geometries.push(innerTickRingGeo);
    const innerTickMat = new THREE.MeshBasicMaterial({
      color: '#94a3b8',
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    });
    materials.push(innerTickMat);
    const innerTickRing = new THREE.Mesh(innerTickRingGeo, innerTickMat);
    ringGroup.add(innerTickRing);

    // Tilted equatorial scan sweep plane ring
    const sweepRingGeo = new THREE.TorusGeometry(3.52, 0.012, 8, 128);
    geometries.push(sweepRingGeo);
    const sweepRingMat = new THREE.MeshBasicMaterial({
      color: '#3b82f6',
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    });
    materials.push(sweepRingMat);
    const sweepRing = new THREE.Mesh(sweepRingGeo, sweepRingMat);
    sweepRing.rotation.x = Math.PI * 0.42;
    ringGroup.add(sweepRing);

    // 7. Restrained Fresnel Protective Shell
    const fresnelGeo = new THREE.SphereGeometry(3.0, 48, 32);
    geometries.push(fresnelGeo);
    const fresnelMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uColor: { value: new THREE.Color('#3b82f6') },
        uOpacity: { value: 0.0 },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPos.xyz);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          float rim = pow(1.0 - max(dot(vNormal, vViewDir), 0.0), 3.6);
          gl_FragColor = vec4(uColor, rim * uOpacity);
        }
      `,
    });
    materials.push(fresnelMat);
    const fresnelShell = new THREE.Mesh(fresnelGeo, fresnelMat);
    shieldRoot.add(fresnelShell);

    // 8. Architectural Protected Asset Plates (emerge smoothly on scroll)
    const artifactGroup = new THREE.Group();
    scene.add(artifactGroup);

    const plateGeo = new THREE.PlaneGeometry(1.75, 2.18);
    geometries.push(plateGeo);

    const kinds: Array<'pdf' | 'email' | 'url'> = ['pdf', 'email', 'url'];
    const plateMeshes: THREE.Mesh[] = [];
    const plateMats: THREE.MeshStandardMaterial[] = [];

    kinds.forEach((kind) => {
      const tex = createArtifactTexture(kind, maxAniso);
      textures.push(tex);
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        transparent: true,
        opacity: 0,
        metalness: 0.2,
        roughness: 0.45,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      materials.push(mat);
      plateMats.push(mat);

      const mesh = new THREE.Mesh(plateGeo, mat);
      artifactGroup.add(mesh);
      plateMeshes.push(mesh);
    });

    // 9. Controlled, sparse signal nodes (NOT floating snow)
    const signalCount = density === 'high' ? 42 : density === 'low' ? 18 : 28;
    const signalPos = new Float32Array(signalCount * 3);
    let pSeed = 9187;
    const prand = () => {
      pSeed = (pSeed * 16807) % 2147483647;
      return (pSeed - 1) / 2147483646;
    };
    for (let i = 0; i < signalCount; i++) {
      const angle = prand() * Math.PI * 2;
      const radius = 3.8 + prand() * 4.5;
      signalPos[i * 3] = Math.cos(angle) * radius;
      signalPos[i * 3 + 1] = (prand() - 0.5) * 6.5;
      signalPos[i * 3 + 2] = -2.0 - prand() * 5.0;
    }
    const signalGeo = new THREE.BufferGeometry();
    signalGeo.setAttribute('position', new THREE.BufferAttribute(signalPos, 3));
    geometries.push(signalGeo);

    const signalMat = new THREE.PointsMaterial({
      color: '#60a5fa',
      size: 0.042,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
    });
    materials.push(signalMat);
    const signalPoints = new THREE.Points(signalGeo, signalMat);
    scene.add(signalPoints);

    // Subtle pointer parallax
    let targetMouseX = 0;
    let targetMouseY = 0;
    let curMouseX = 0;
    let curMouseY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      targetMouseX = (e.clientX / window.innerWidth) * 2 - 1;
      targetMouseY = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    // Context loss resilience
    let contextLost = false;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // Animation loop — zero per-frame allocations
    const startTime = performance.now();
    let lastTime = startTime;
    let rafId = 0;
    let disposed = false;
    let smoothScroll = 0;
    let smoothModeDim = modeRef.current === 'hero' ? 1 : 0.25;
    let smoothAnalyze = 0;

    // Pre-allocated base transform for asset plates
    const plateBasePos = [
      new THREE.Vector3(-3.35, 0.55, -1.6),
      new THREE.Vector3(3.45, -0.25, -1.9),
      new THREE.Vector3(0.4, 2.35, -3.2),
    ];
    const plateBaseRotY = [0.42, -0.45, -0.1];

    const renderFrame = (elapsed: number, dt: number) => {
      const clampedDt = Math.min(dt, 0.05);
      const t = prefersReduced ? 3.2 : elapsed;

      const rawScroll = scrollProgressRef ? scrollProgressRef.current : 0;
      smoothScroll = THREE.MathUtils.damp(smoothScroll, rawScroll, 4.2, clampedDt);

      const modeTarget = modeRef.current === 'hero' ? 1.0 : 0.22;
      smoothModeDim = THREE.MathUtils.damp(smoothModeDim, modeTarget, 3.8, clampedDt);

      const analyzeTarget = analyzingRef.current ? 1.0 : 0.0;
      smoothAnalyze = THREE.MathUtils.damp(smoothAnalyze, analyzeTarget, 4.5, clampedDt);

      curMouseX = THREE.MathUtils.damp(curMouseX, prefersReduced ? 0 : targetMouseX, 3.2, clampedDt);
      curMouseY = THREE.MathUtils.damp(curMouseY, prefersReduced ? 0 : targetMouseY, 3.2, clampedDt);

      // Opening sequence choreography (fast, non-blocking: completes by ~2.2s)
      const emerge = THREE.MathUtils.clamp((t - 0.1) / 1.15, 0, 1);
      const emergeEase = 1 - Math.pow(1 - emerge, 3);
      const scanActivate = THREE.MathUtils.clamp((t - 0.65) / 0.95, 0, 1);
      const scanEase = 1 - Math.pow(1 - scanActivate, 2);

      // Desktop offsets shield gently to the right so left-aligned hero copy breathes cleanly
      const isWide = window.innerWidth >= 1024;
      const heroShiftX = isWide ? 1.65 : 0;
      const heroShiftY = isWide ? 0.05 : 0.55;

      // As user scrolls from 0 -> 0.55, shield centers behind the threat/protection story
      const scrollCenterPhase = THREE.MathUtils.clamp(smoothScroll * 2.4, 0, 1);
      const targetX = THREE.MathUtils.lerp(heroShiftX, 0, scrollCenterPhase) * smoothModeDim;
      const targetY =
        THREE.MathUtils.lerp(heroShiftY, 0.18, scrollCenterPhase) +
        (1 - emergeEase) * -0.55 +
        (prefersReduced ? 0 : Math.sin(t * 0.65) * 0.08);
      const targetZ =
        THREE.MathUtils.lerp(0.25, -2.15, Math.min(smoothScroll * 1.6, 1)) -
        (1 - emergeEase) * 2.2 -
        (1 - smoothModeDim) * 1.8;

      shieldRoot.position.set(targetX, targetY, targetZ);

      const scaleBase = isWide ? 0.94 : 0.68;
      const scaleScroll = THREE.MathUtils.lerp(1.0, 0.86, smoothScroll);
      const s = scaleBase * scaleScroll * (0.86 + emergeEase * 0.14);
      shieldRoot.scale.setScalar(s);

      // Smooth shield rotation driven by entrance, pointer parallax, and scroll
      const baseRotY =
        -0.28 * (1 - scrollCenterPhase) +
        smoothScroll * Math.PI * 0.36 +
        (1 - emergeEase) * -0.55;
      shieldTilt.rotation.y = baseRotY + curMouseX * 0.14 + (prefersReduced ? 0 : Math.sin(t * 0.42) * 0.05);
      shieldTilt.rotation.x = curMouseY * -0.09 + 0.06 * (1 - smoothScroll);
      shieldTilt.rotation.z = Math.sin(t * 0.31) * (prefersReduced ? 0 : 0.018);

      // Lighting activation during Scene 01 -> 02
      const lightLift = 0.25 + emergeEase * 0.75;
      keyLight.intensity = 1.85 * lightLift * (0.72 + smoothModeDim * 0.28);
      rimBlueLeft.intensity = (2.4 + smoothAnalyze * 1.4) * (0.3 + scanEase * 0.7);
      accentBlueMat.emissiveIntensity = (0.45 + smoothAnalyze * 0.95) * scanEase;

      // Scanning rings activation & rotation
      const ringVisibility = scanEase * smoothModeDim * (1.0 - smoothScroll * 0.38);
      const ringSpin = prefersReduced ? 0 : t * (0.28 + smoothAnalyze * 1.25);
      mainRingMat.opacity = (0.2 + smoothAnalyze * 0.25) * ringVisibility;
      arcMatA.opacity = (0.58 + smoothAnalyze * 0.3) * ringVisibility;
      innerTickMat.opacity = 0.16 * ringVisibility;
      sweepRingMat.opacity = (0.24 + smoothAnalyze * 0.32) * ringVisibility;

      arcA.rotation.z = 0.4 + ringSpin;
      arcB.rotation.z = Math.PI + 0.4 + ringSpin;
      sweepRing.rotation.z = -ringSpin * 0.8;
      sweepRing.rotation.x = Math.PI * 0.38 + Math.sin(t * 0.4) * (prefersReduced ? 0 : 0.18);

      // Fresnel protective shell
      fresnelMat.uniforms.uOpacity.value = (0.14 + smoothAnalyze * 0.1) * scanEase * smoothModeDim;

      // Protected asset plates emerge smoothly between scroll 0.1 and 0.65
      const platePhase =
        THREE.MathUtils.smoothstep(smoothScroll, 0.06, 0.28) *
        (1.0 - THREE.MathUtils.smoothstep(smoothScroll, 0.56, 0.82)) *
        smoothModeDim;

      for (let i = 0; i < plateMeshes.length; i++) {
        const pm = plateMeshes[i];
        const bp = plateBasePos[i];
        const drift = prefersReduced ? 0 : Math.sin(t * 0.55 + i * 2.1) * 0.14;
        pm.position.set(
          bp.x * (0.85 + platePhase * 0.22),
          bp.y + drift,
          bp.z + (1 - platePhase) * -1.8
        );
        pm.rotation.y = plateBaseRotY[i] + curMouseX * 0.08 + smoothScroll * (i % 2 === 0 ? 0.12 : -0.12);
        pm.rotation.x = curMouseY * -0.05;
        plateMats[i].opacity = platePhase * 0.48;
        pm.visible = platePhase > 0.01;
      }

      // Sparse signal points drift very subtly
      signalPoints.rotation.y = prefersReduced ? 0 : t * 0.018 + smoothScroll * 0.25;
      signalMat.opacity = 0.28 * emergeEase * smoothModeDim;

      // Camera subtle depth breathing
      camera.position.x = curMouseX * 0.28;
      camera.position.y = 0.15 + curMouseY * 0.16;
      camera.lookAt(targetX * 0.22, 0.05, 0);

      renderer.render(scene, camera);
    };

    const scheduleNext = () => {
      if (disposed || prefersReduced) return;
      if (isSoftwareGl && 'fenceSync' in gl) {
        const gl2 = gl as WebGL2RenderingContext;
        const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl2.flush();
        const poll = () => {
          if (disposed) return;
          if (!sync) {
            setTimeout(() => {
              if (!disposed) rafId = requestAnimationFrame(tick);
            }, 80);
            return;
          }
          const state = gl2.getSyncParameter(sync, gl2.SYNC_STATUS);
          if (state === gl2.SIGNALED) {
            gl2.deleteSync(sync);
            setTimeout(() => {
              if (!disposed) rafId = requestAnimationFrame(tick);
            }, 80);
          } else {
            setTimeout(poll, 16);
          }
        };
        setTimeout(poll, 16);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    const tick = (now: number) => {
      if (disposed) return;
      if (contextLost || document.hidden) {
        scheduleNext();
        return;
      }
      const elapsed = (now - startTime) * 0.001;
      const dt = (now - lastTime) * 0.001;
      lastTime = now;
      renderFrame(elapsed, dt);
      scheduleNext();
    };

    // Initial synchronous draw so frame 1 is never blank
    renderFrame(prefersReduced ? 3.2 : 0.15, 0.016);
    if (!prefersReduced) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      softboxes.forEach((s) => s.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [enabled, density, scrollProgressRef]);

  if (!enabled) return null;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-0 pointer-events-none select-none overflow-hidden"
      aria-hidden="true"
    >
      {/* Subtle architectural vignette keeping typography high-contrast */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 68% 44%, rgba(59,130,246,0.06) 0%, rgba(4,6,10,0.42) 52%, rgba(4,6,10,0.88) 100%)',
        }}
      />
    </div>
  );
};
