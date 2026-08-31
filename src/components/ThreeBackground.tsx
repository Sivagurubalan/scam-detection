/**
 * ScamShield AI — Executive 3D Cyber Defense & Neural Intelligence Canvas
 * Built with Three.js — Ultra-refined, production-grade visual telemetry
 */

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface ThreeBackgroundProps {
  isAnalyzing?: boolean;
  enabled?: boolean;
  density?: 'low' | 'medium' | 'high';
}

export const ThreeBackground: React.FC<ThreeBackgroundProps> = ({
  isAnalyzing = false,
  enabled = true,
  density = 'high',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const isAnalyzingRef = useRef(isAnalyzing);

  useEffect(() => {
    isAnalyzingRef.current = isAnalyzing;
  }, [isAnalyzing]);

  useEffect(() => {
    if (!enabled || !containerRef.current) return;

    const container = containerRef.current;
    let animationFrameId: number;

    // 1. Scene & Fog with rich deep obsidian gradient
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050505, 0.0015);

    // 2. Camera Setup
    const camera = new THREE.PerspectiveCamera(
      55,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.z = 80;
    camera.position.y = 8;

    // 3. High-Performance WebGL Renderer
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x050505, 0); // Transparent so CSS ambient backdrop layers shine through
    container.appendChild(renderer.domElement);

    // 4. Mouse Tracking & Fluid Parallax Interpolation
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const onMouseMove = (e: MouseEvent) => {
      mouseX = (e.clientX - window.innerWidth / 2) * 0.04;
      mouseY = (e.clientY - window.innerHeight / 2) * 0.04;
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });

    // Master Group for 3D Cyber Core & Orbital Structures
    const mainGroup = new THREE.Group();
    scene.add(mainGroup);

    // === A. Central Neural Security Node (Multifaceted Icosahedron & Hexagonal Core) ===
    const coreGeo = new THREE.IcosahedronGeometry(17, 1);
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xC5A059, // Champagne Gold
      wireframe: true,
      transparent: true,
      opacity: 0.35,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    mainGroup.add(coreMesh);

    // Core Vertex Points (Glowing nodes at intersections)
    const corePointsMat = new THREE.PointsMaterial({
      color: 0xE5C378,
      size: 1.8,
      transparent: true,
      opacity: 0.8,
    });
    const corePoints = new THREE.Points(coreGeo, corePointsMat);
    mainGroup.add(corePoints);

    // Inner Radiant Shield (Dodecahedron Armor)
    const innerGeo = new THREE.DodecahedronGeometry(11, 0);
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0xD4AF37,
      wireframe: true,
      transparent: true,
      opacity: 0.5,
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    mainGroup.add(innerMesh);

    // Outer Sentinel Cage (Octahedron Lattice)
    const outerGeo = new THREE.OctahedronGeometry(23, 2);
    const outerMat = new THREE.MeshBasicMaterial({
      color: 0x96733B,
      wireframe: true,
      transparent: true,
      opacity: 0.2,
    });
    const outerMesh = new THREE.Mesh(outerGeo, outerMat);
    mainGroup.add(outerMesh);

    // === B. Gyroscopic Orbital Radar Rings ===
    const rings: THREE.Line[] = [];
    const ringConfigs = [
      { radius: 27, color: 0xC5A059, rotX: 0.3, rotY: 0, opacity: 0.35 },
      { radius: 33, color: 0xD4AF37, rotX: 0.6, rotY: 0.4, opacity: 0.28 },
      { radius: 39, color: 0x8E6D34, rotX: 0.9, rotY: 0.8, opacity: 0.22 },
      { radius: 45, color: 0xE5C378, rotX: 1.2, rotY: 1.2, opacity: 0.15 },
    ];

    ringConfigs.forEach((cfg) => {
      const ringGeo = new THREE.BufferGeometry();
      const points: THREE.Vector3[] = [];
      const segments = 80;
      for (let j = 0; j <= segments; j++) {
        const theta = (j / segments) * Math.PI * 2;
        points.push(new THREE.Vector3(Math.cos(theta) * cfg.radius, 0, Math.sin(theta) * cfg.radius));
      }
      ringGeo.setFromPoints(points);
      const ringMat = new THREE.LineBasicMaterial({
        color: cfg.color,
        transparent: true,
        opacity: cfg.opacity,
      });
      const ring = new THREE.Line(ringGeo, ringMat);
      ring.rotation.x = cfg.rotX;
      ring.rotation.y = cfg.rotY;
      mainGroup.add(ring);
      rings.push(ring);
    });

    // === C. Neural Constellation Particle Network & Telemetry Cloud ===
    const particleCount = density === 'low' ? 350 : density === 'medium' ? 700 : 1000;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const particleVelocities: { x: number; y: number; z: number }[] = [];

    const palette = [
      new THREE.Color(0xC5A059), // Champagne Gold
      new THREE.Color(0xE5C378), // Radiant Gold
      new THREE.Color(0xD4AF37), // Metallic Gold
      new THREE.Color(0xF3EFEA), // Pure Light Platinum
      new THREE.Color(0x8E6D34), // Rich Bronze
      new THREE.Color(0x3B82F6), // Subtle Quantum Blue Accent (Cyber security accent)
    ];

    for (let i = 0; i < particleCount; i++) {
      const dist = 20 + Math.random() * 110;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);

      positions[i * 3] = dist * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = (dist * Math.sin(phi) * Math.sin(theta)) * 0.65;
      positions[i * 3 + 2] = dist * Math.cos(phi);

      particleVelocities.push({
        x: (Math.random() - 0.5) * 0.03,
        y: (Math.random() - 0.5) * 0.03,
        z: (Math.random() - 0.5) * 0.03,
      });

      const color = palette[Math.floor(Math.random() * palette.length)];
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Custom Soft Radial Particle Flare Texture
    const flareCanvas = document.createElement('canvas');
    flareCanvas.width = 32;
    flareCanvas.height = 32;
    const flareCtx = flareCanvas.getContext('2d')!;
    const flareGrad = flareCtx.createRadialGradient(16, 16, 0, 16, 16, 16);
    flareGrad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    flareGrad.addColorStop(0.25, 'rgba(242, 223, 167, 0.9)');
    flareGrad.addColorStop(0.6, 'rgba(197, 160, 89, 0.35)');
    flareGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    flareCtx.fillStyle = flareGrad;
    flareCtx.fillRect(0, 0, 32, 32);
    const particleTexture = new THREE.CanvasTexture(flareCanvas);

    const particleMat = new THREE.PointsMaterial({
      size: 2.4,
      map: particleTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // === D. Neural Constellation Connector Lines (Dynamic Subnet Graph) ===
    const lineCount = 120;
    const linePositions = new Float32Array(lineCount * 2 * 3);
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    const lineMat = new THREE.LineBasicMaterial({
      color: 0xC5A059,
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
    });
    const constellationLines = new THREE.LineSegments(lineGeo, lineMat);
    scene.add(constellationLines);

    // === E. Perspective Infinite Defense Grid Matrix ===
    const gridHelper = new THREE.GridHelper(280, 48, 0xC5A059, 0x161616);
    gridHelper.position.y = -35;
    gridHelper.material.opacity = 0.22;
    gridHelper.material.transparent = true;
    scene.add(gridHelper);

    // Animation Loop
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();
      const analyzing = isAnalyzingRef.current;
      const speedMultiplier = analyzing ? 3.2 : 1;

      // Mouse Parallax easing
      targetX += (mouseX - targetX) * 0.05;
      targetY += (mouseY - targetY) * 0.05;

      camera.position.x = targetX * 0.35;
      camera.position.y = 8 - targetY * 0.25;
      camera.lookAt(0, 0, 0);

      // Core Shield Rotations
      coreMesh.rotation.x = elapsedTime * 0.22 * speedMultiplier;
      coreMesh.rotation.y = elapsedTime * 0.3 * speedMultiplier;
      corePoints.rotation.x = coreMesh.rotation.x;
      corePoints.rotation.y = coreMesh.rotation.y;

      innerMesh.rotation.x = -elapsedTime * 0.35 * speedMultiplier;
      innerMesh.rotation.z = elapsedTime * 0.28 * speedMultiplier;

      outerMesh.rotation.y = -elapsedTime * 0.12 * speedMultiplier;
      outerMesh.rotation.z = -elapsedTime * 0.18 * speedMultiplier;

      // Ring Orbitals
      rings.forEach((ring, i) => {
        ring.rotation.z = elapsedTime * (0.18 + i * 0.08) * speedMultiplier;
        ring.rotation.x += (i % 2 === 0 ? 0.0015 : -0.0015) * speedMultiplier;
      });

      // Particle Cloud Physics & Rotation
      particles.rotation.y = elapsedTime * 0.04 * speedMultiplier;
      particles.rotation.x = Math.sin(elapsedTime * 0.08) * 0.04;

      // Dynamic Constellation Graph Update (Connect nearest nodes)
      const posAttr = particleGeo.getAttribute('position') as THREE.BufferAttribute;
      const posArray = posAttr.array as Float32Array;
      let lineVertexIndex = 0;

      for (let i = 0; i < Math.min(particleCount, 80); i++) {
        const x1 = posArray[i * 3];
        const y1 = posArray[i * 3 + 1];
        const z1 = posArray[i * 3 + 2];

        for (let j = i + 1; j < Math.min(particleCount, 80); j++) {
          const x2 = posArray[j * 3];
          const y2 = posArray[j * 3 + 1];
          const z2 = posArray[j * 3 + 2];

          const distSq = (x1 - x2) ** 2 + (y1 - y2) ** 2 + (z1 - z2) ** 2;
          if (distSq < 480 && lineVertexIndex < lineCount * 6) {
            linePositions[lineVertexIndex++] = x1;
            linePositions[lineVertexIndex++] = y1;
            linePositions[lineVertexIndex++] = z1;
            linePositions[lineVertexIndex++] = x2;
            linePositions[lineVertexIndex++] = y2;
            linePositions[lineVertexIndex++] = z2;
          }
        }
      }

      // Clear remaining line segments
      for (let k = lineVertexIndex; k < lineCount * 6; k++) {
        linePositions[k] = 0;
      }
      lineGeo.getAttribute('position').needsUpdate = true;

      // Dynamic Pulsing & Active Defense Animation State
      if (analyzing) {
        const pulse = 1 + Math.sin(elapsedTime * 10) * 0.07;
        mainGroup.scale.set(pulse, pulse, pulse);
        coreMat.opacity = 0.55 + Math.sin(elapsedTime * 8) * 0.2;
        lineMat.opacity = 0.35 + Math.sin(elapsedTime * 6) * 0.15;
      } else {
        mainGroup.scale.set(1, 1, 1);
        coreMat.opacity = 0.35;
        lineMat.opacity = 0.16;
      }

      renderer.render(scene, camera);
    };

    animate();

    // Responsive Resize Handler
    const handleResize = () => {
      if (!container) return;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', onMouseMove);
      cancelAnimationFrame(animationFrameId);

      // Clean up WebGL Memory
      coreGeo.dispose();
      coreMat.dispose();
      corePointsMat.dispose();
      innerGeo.dispose();
      innerMat.dispose();
      outerGeo.dispose();
      outerMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      particleTexture.dispose();
      lineGeo.dispose();
      lineMat.dispose();
      renderer.dispose();

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [enabled, density]);

  if (!enabled) return null;

  return (
    <div
      ref={containerRef}
      id="three-3d-canvas-container"
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden opacity-95 transition-opacity duration-700"
      aria-hidden="true"
    />
  );
};
