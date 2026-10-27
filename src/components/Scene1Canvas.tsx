import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Scene 1 Canvas: A luxury 3D kinetic sculpture & streetwear atelier
 * designed for Fitsz (Nigeria's Fashion Marketplace).
 *
 * Smooth Scroll Kinematics:
 * - 100% cursor/hover free: zero mouse listeners, zero raycasting, zero dynamic cursor lights.
 * - Entirely driven by silky-smooth damped scroll progress (window.scrollY).
 * - Layered strictly behind the glass cards with pointer-events-none for flawless UI interaction.
 * - High-performance procedural Three.js geometry (armillary gold rings, haute-couture silk ribbon,
 *   geometric streetwear apparel silhouette, faceted atelier prism, and orbiting accents).
 */
export const Scene1Canvas: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 1. Detect Software WebGL (headless/fallback GPUs)
    const isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return false;
      }
    })();

    // 2. Setup Scene, Camera, and Renderer
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0A0506');
    scene.fog = new THREE.FogExp2('#0A0506', 0.035);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 11);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    // 3. Studio Environment Reflection via RoomEnvironment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    scene.environment = pmremGenerator.fromScene(roomEnv, 0.04).texture;
    pmremGenerator.dispose();

    // 4. Stable Balanced Studio Lighting Rig (No dynamic moving light jitter)
    const ambientLight = new THREE.AmbientLight('#2A0A12', 0.9);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight('#D4AF37', '#1A0A0F', 1.1);
    scene.add(hemiLight);

    // Key Light: Warm gold
    const keyLight = new THREE.DirectionalLight('#EFD78A', 2.8);
    keyLight.position.set(6, 7, 6);
    scene.add(keyLight);

    // Rim Light: Deep wine burgundy
    const rimLight = new THREE.DirectionalLight('#9C274B', 3.0);
    rimLight.position.set(-6, -4, -3);
    scene.add(rimLight);

    // Soft Fill Light
    const fillLight = new THREE.DirectionalLight('#D4AF37', 1.2);
    fillLight.position.set(0, -5, 4);
    scene.add(fillLight);

    // 5. Luxury PBR Materials
    const goldMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#D4AF37'),
      metalness: 0.95,
      roughness: 0.16,
      clearcoat: 0.6,
      clearcoatRoughness: 0.15,
      reflectivity: 0.95,
    });

    const lightGoldMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#EFD78A'),
      metalness: 0.92,
      roughness: 0.2,
      clearcoat: 0.45,
    });

    const burgundyRibbonMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#5E1226'),
      roughness: 0.35,
      metalness: 0.25,
      clearcoat: 0.75,
      clearcoatRoughness: 0.18,
      sheen: 0.9,
      sheenColor: new THREE.Color('#B83256'),
      side: THREE.DoubleSide,
    });

    const darkWineMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#3B0A17'),
      metalness: 0.82,
      roughness: 0.22,
      clearcoat: 0.65,
    });

    const gemMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#7A1A33'),
      metalness: 0.35,
      roughness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      transparent: true,
      opacity: 0.9,
    });

    // Streetwear Apparel Model Materials
    const apparelFabricMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#3B0A17'),
      roughness: 0.45,
      metalness: 0.2,
      clearcoat: 0.3,
      sheen: 0.8,
      sheenColor: new THREE.Color('#9C274B'),
    });

    const apparelTrimMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#D4AF37'),
      metalness: 0.95,
      roughness: 0.18,
      clearcoat: 0.5,
    });

    // 6. Kinetic Sculpture Assembly
    const sculptureGroup = new THREE.Group();
    sculptureGroup.position.set(1.4, 0.2, 0);
    scene.add(sculptureGroup);

    // Part A: Primary Armillary Gold Ring
    const outerRingGeo = new THREE.TorusGeometry(3.2, 0.08, 32, 100);
    const outerRing = new THREE.Mesh(outerRingGeo, goldMaterial);
    sculptureGroup.add(outerRing);

    // Part B: Secondary Interlocking Gold Ring
    const midRingGeo = new THREE.TorusGeometry(2.4, 0.068, 32, 100);
    const midRing = new THREE.Mesh(midRingGeo, lightGoldMaterial);
    midRing.rotation.x = Math.PI / 3;
    midRing.rotation.y = Math.PI / 6;
    sculptureGroup.add(midRing);

    // Part C: Inner Fine Atelier Ring
    const innerRingGeo = new THREE.TorusGeometry(1.7, 0.052, 32, 80);
    const innerRing = new THREE.Mesh(innerRingGeo, darkWineMaterial);
    innerRing.rotation.x = -Math.PI / 4;
    innerRing.rotation.z = Math.PI / 5;
    sculptureGroup.add(innerRing);

    // Part D: Central Faceted Atelier Prism
    const prismGeo = new THREE.IcosahedronGeometry(0.78, 0);
    const prismMesh = new THREE.Mesh(prismGeo, gemMaterial);
    sculptureGroup.add(prismMesh);

    // Part E: Floating Haute-Couture Silk Ribbon Knot
    const ribbonGeo = new THREE.TorusKnotGeometry(1.6, 0.22, 120, 24, 2, 3);
    const ribbonMesh = new THREE.Mesh(ribbonGeo, burgundyRibbonMaterial);
    ribbonMesh.scale.set(0.85, 0.85, 0.85);
    sculptureGroup.add(ribbonMesh);

    // Part F: Floating Streetwear Apparel Silhouette
    const apparelGroup = new THREE.Group();
    apparelGroup.position.set(-2.2, -0.6, 1.2);
    apparelGroup.scale.set(0.68, 0.68, 0.68);
    sculptureGroup.add(apparelGroup);

    // Torso silhouette
    const torsoGeo = new THREE.CylinderGeometry(0.55, 0.65, 1.4, 6, 1);
    const torsoMesh = new THREE.Mesh(torsoGeo, apparelFabricMaterial);
    apparelGroup.add(torsoMesh);

    // Collar / neckline trim
    const collarGeo = new THREE.TorusGeometry(0.48, 0.08, 16, 24);
    const collarMesh = new THREE.Mesh(collarGeo, apparelTrimMaterial);
    collarMesh.rotation.x = Math.PI / 2;
    collarMesh.position.y = 0.72;
    apparelGroup.add(collarMesh);

    // Gold vertical zipper / seam accent
    const zipperGeo = new THREE.BoxGeometry(0.04, 1.35, 0.06);
    const zipperMesh = new THREE.Mesh(zipperGeo, apparelTrimMaterial);
    zipperMesh.position.set(0, 0.05, 0.58);
    apparelGroup.add(zipperMesh);

    // Gold brand medallion on chest
    const medallionGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.03, 16);
    const medallionMesh = new THREE.Mesh(medallionGeo, goldMaterial);
    medallionMesh.rotation.x = Math.PI / 2;
    medallionMesh.position.set(0.25, 0.35, 0.58);
    apparelGroup.add(medallionMesh);

    // Part G: Orbiting Accent Studs
    const orbitersGroup = new THREE.Group();
    sculptureGroup.add(orbitersGroup);

    const sphereGeo = new THREE.SphereGeometry(0.13, 24, 24);
    const orbiter1 = new THREE.Mesh(sphereGeo, goldMaterial);
    orbiter1.position.set(2.9, 0, 0);
    orbitersGroup.add(orbiter1);

    const orbiter2 = new THREE.Mesh(sphereGeo, lightGoldMaterial);
    orbiter2.position.set(-2.4, 1.8, 0.9);
    orbiter2.scale.setScalar(0.85);
    orbitersGroup.add(orbiter2);

    const orbiter3 = new THREE.Mesh(sphereGeo, goldMaterial);
    orbiter3.position.set(1.5, -2.6, -0.6);
    orbiter3.scale.setScalar(0.7);
    orbitersGroup.add(orbiter3);

    // Part H: Procedural Gold Dust & Ember Constellation
    const particleCount = 220;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      particlePositions[i3] = (Math.random() - 0.5) * 16;
      particlePositions[i3 + 1] = (Math.random() - 0.5) * 14;
      particlePositions[i3 + 2] = (Math.random() - 0.5) * 10;
    }

    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));

    const particleCanvas = document.createElement('canvas');
    particleCanvas.width = 64;
    particleCanvas.height = 64;
    const pctx = particleCanvas.getContext('2d');
    if (pctx) {
      const grad = pctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, 'rgba(239, 215, 138, 1)');
      grad.addColorStop(0.3, 'rgba(212, 175, 55, 0.85)');
      grad.addColorStop(0.7, 'rgba(122, 26, 51, 0.35)');
      grad.addColorStop(1, 'rgba(10, 5, 6, 0)');
      pctx.fillStyle = grad;
      pctx.fillRect(0, 0, 64, 64);
    }
    const particleTexture = new THREE.CanvasTexture(particleCanvas);
    particleTexture.colorSpace = THREE.SRGBColorSpace;

    const particlesMat = new THREE.PointsMaterial({
      size: 0.22,
      map: particleTexture,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(particlesGeo, particlesMat);
    scene.add(particles);

    // 7. Pure Scroll-Driven Kinematics (No mouse listeners or hover states)
    let targetScrollProgress = 0;
    let targetScrollY = 0;
    let currentScrollProgress = 0;
    let currentScrollY = 0;

    const handleScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const y = window.scrollY || window.pageYOffset || 0;
      targetScrollY = y;
      targetScrollProgress = Math.min(Math.max(y / maxScroll, 0), 1);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });

    // 8. Responsive Resize Handling
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;

      camera.aspect = w / h;

      if (w < 768) {
        camera.position.z = 13.5;
        sculptureGroup.position.set(0, 0.6, 0);
        sculptureGroup.scale.setScalar(0.7);
      } else if (w < 1200) {
        camera.position.z = 11.5;
        sculptureGroup.position.set(0.8, 0.2, 0);
        sculptureGroup.scale.setScalar(0.85);
      } else {
        camera.position.z = 10.5;
        sculptureGroup.position.set(1.4, 0.2, 0);
        sculptureGroup.scale.setScalar(1.0);
      }

      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    // 9. Continuous Animation Loop with Exponential Damping & Pacing
    const clock = new THREE.Clock();
    let frameId = 0;
    let isDisposed = false;

    function afterDraw(cb: () => void) {
      if (isDisposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (isDisposed) return;
        const state = sync && gl.getSyncParameter ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : null;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 8);
        } else {
          if (sync && gl.deleteSync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 60);
        }
      };
      frameId = window.setTimeout(poll, 8);
    }

    function tick() {
      if (isDisposed) return;
      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      // Silky-smooth exponential damping for scroll progress
      currentScrollY = THREE.MathUtils.damp(currentScrollY, targetScrollY, 3.5, delta);
      currentScrollProgress = THREE.MathUtils.damp(currentScrollProgress, targetScrollProgress, 3.5, delta);

      // Camera parallax drift driven by scroll
      camera.position.y = -currentScrollProgress * 1.8;
      camera.rotation.x = -currentScrollProgress * 0.08;

      // Base responsive positions
      const isMobile = window.innerWidth < 768;
      const baseSculptX = isMobile ? 0 : 1.4;
      const baseSculptY = isMobile ? 0.6 : 0.2;

      // Sculpture subtle floating motion + scroll progression
      sculptureGroup.position.x = baseSculptX - currentScrollProgress * 0.8;
      sculptureGroup.position.y = baseSculptY + Math.sin(elapsed * 0.8) * 0.12 - currentScrollProgress * 1.2;
      sculptureGroup.position.z = -currentScrollProgress * 1.5;

      // Sculpture rotational choreography on scroll
      sculptureGroup.rotation.y = elapsed * 0.1 + currentScrollProgress * Math.PI * 1.2;
      sculptureGroup.rotation.x = Math.sin(elapsed * 0.4) * 0.06 + currentScrollProgress * 0.35;
      sculptureGroup.rotation.z = Math.cos(elapsed * 0.3) * 0.04 - currentScrollProgress * 0.2;

      // 1. OUTER GOLD ARMILLARY RING
      outerRing.rotation.x = elapsed * 0.12 + currentScrollProgress * 2.2;
      outerRing.rotation.y = elapsed * 0.18 + currentScrollProgress * 1.8;

      // 2. MID INTERLOCKING GOLD RING
      midRing.rotation.x = elapsed * 0.16 - currentScrollProgress * 1.9 + Math.PI / 3;
      midRing.rotation.z = -elapsed * 0.22 + currentScrollProgress * 1.5;

      // 3. INNER WINE CORE RING
      innerRing.rotation.y = -elapsed * 0.26 + currentScrollProgress * 2.4;
      innerRing.rotation.z = elapsed * 0.12 - currentScrollProgress * 0.9;

      // 4. CENTRAL ATELIER PRISM
      prismMesh.rotation.x = -elapsed * 0.24 + currentScrollProgress * 3.2;
      prismMesh.rotation.y = elapsed * 0.3 + currentScrollProgress * 2.8;
      const prismScale = 1.0 + Math.sin(elapsed * 1.5 + currentScrollProgress * Math.PI * 2) * 0.06;
      prismMesh.scale.set(prismScale, prismScale, prismScale);

      // 5. HAUTE-COUTURE SILK RIBBON KNOT
      ribbonMesh.rotation.x = elapsed * 0.14 + currentScrollProgress * 1.6;
      ribbonMesh.rotation.y = -elapsed * 0.19 - currentScrollProgress * 1.9;
      ribbonMesh.rotation.z = elapsed * 0.08 + currentScrollProgress * 1.2;

      // 6. STREETWEAR ATELIER APPAREL MODEL
      apparelGroup.position.y = -0.6 + Math.sin(elapsed * 1.2) * 0.1 - currentScrollProgress * 0.6;
      apparelGroup.rotation.y = elapsed * 0.12 + currentScrollProgress * Math.PI * 0.9;
      apparelGroup.rotation.x = Math.sin(elapsed * 0.8) * 0.06 + currentScrollProgress * 0.2;

      // 7. ORBITING ACCENT STUDS
      orbitersGroup.rotation.y = elapsed * 0.32 + currentScrollProgress * 2.2;
      orbitersGroup.rotation.x = Math.sin(elapsed * 0.25) * 0.18 + currentScrollProgress * 0.4;

      // 8. PROCEDURAL GOLD DUST & EMBERS
      particles.position.y = (currentScrollY * 0.002) % 4 - 2;
      particles.rotation.y = elapsed * 0.02 + currentScrollProgress * 0.5;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    // Start loop
    tick();

    // 10. Robust Cleanup on Component Unmount
    return () => {
      isDisposed = true;
      if (isSoftwareGl) {
        clearTimeout(frameId);
      } else {
        cancelAnimationFrame(frameId);
      }

      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);

      // Dispose Geometries
      outerRingGeo.dispose();
      midRingGeo.dispose();
      innerRingGeo.dispose();
      prismGeo.dispose();
      ribbonGeo.dispose();
      torsoGeo.dispose();
      collarGeo.dispose();
      zipperGeo.dispose();
      medallionGeo.dispose();
      sphereGeo.dispose();
      particlesGeo.dispose();

      // Dispose Materials
      goldMaterial.dispose();
      lightGoldMaterial.dispose();
      burgundyRibbonMaterial.dispose();
      darkWineMaterial.dispose();
      gemMaterial.dispose();
      apparelFabricMaterial.dispose();
      apparelTrimMaterial.dispose();
      particlesMat.dispose();
      particleTexture.dispose();

      // Dispose PMREM Environment
      if (scene.environment) {
        scene.environment.dispose();
      }

      // Dispose Renderer & DOM
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentElement) {
        renderer.domElement.parentElement.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      id="scene-1-canvas-container"
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none bg-[#0A0506]"
    />
  );
};
