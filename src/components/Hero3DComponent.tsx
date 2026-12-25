import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RotateCw, CheckCircle2 } from 'lucide-react';

interface Hero3DComponentProps {
  onExploreClick?: () => void;
}

type HeroComponentType = 'gear' | 'shaft' | 'hub' | 'sleeve';

export default function Hero3DComponent({ onExploreClick }: Hero3DComponentProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const partGroupRef = useRef<THREE.Group | null>(null);
  const animFrameId = useRef<number | null>(null);

  const [activePartType, setActivePartType] = useState<HeroComponentType>('gear');
  const [isInteracting, setIsInteracting] = useState(false);

  // Interaction tracking
  const isDraggingRef = useRef(false);
  const previousPointer = useRef({ x: 0, y: 0 });
  const angularVelocity = useRef({ x: 0, y: 0.005 });

  // Generate real procedural CNC toolpath micro-grooves
  const texturesRef = useRef<{ normalMap: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture } | null>(null);

  const getMachinedTextures = () => {
    if (texturesRef.current) return texturesRef.current;

    // Normal map for micro-lathe and hobbing grooves
    const nCanvas = document.createElement('canvas');
    nCanvas.width = 512;
    nCanvas.height = 512;
    const nCtx = nCanvas.getContext('2d')!;
    nCtx.fillStyle = '#8080ff';
    nCtx.fillRect(0, 0, 512, 512);

    const nImg = nCtx.getImageData(0, 0, 512, 512);
    const nData = nImg.data;
    for (let y = 0; y < 512; y++) {
      const wave = Math.sin(y * 0.5) * 12 + (Math.random() - 0.5) * 8;
      for (let x = 0; x < 512; x++) {
        const i = (y * 512 + x) * 4;
        const noise = (Math.random() - 0.5) * 10;
        nData[i] = Math.min(255, Math.max(0, 128 + wave * 0.35 + noise));
        nData[i + 1] = Math.min(255, Math.max(0, 128 + noise * 0.6));
        nData[i + 2] = 255;
        nData[i + 3] = 255;
      }
    }
    nCtx.putImageData(nImg, 0, 0);

    const normalMap = new THREE.CanvasTexture(nCanvas);
    normalMap.wrapS = THREE.RepeatWrapping;
    normalMap.wrapT = THREE.RepeatWrapping;
    normalMap.repeat.set(6, 6);

    // Roughness map for brushed metal anisotropy
    const rCanvas = document.createElement('canvas');
    rCanvas.width = 512;
    rCanvas.height = 512;
    const rCtx = rCanvas.getContext('2d')!;
    rCtx.fillStyle = '#484d54';
    rCtx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 2) {
      const val = Math.floor(45 + Math.random() * 40);
      rCtx.fillStyle = `rgb(${val},${val},${val})`;
      rCtx.fillRect(0, y, 512, 1);
    }
    const roughnessMap = new THREE.CanvasTexture(rCanvas);
    roughnessMap.wrapS = THREE.RepeatWrapping;
    roughnessMap.wrapT = THREE.RepeatWrapping;
    roughnessMap.repeat.set(4, 8);

    texturesRef.current = { normalMap, roughnessMap };
    return texturesRef.current;
  };

  // Build high-realism automotive geometry
  const buildComponent = (type: HeroComponentType): THREE.Group => {
    const root = new THREE.Group();
    const { normalMap, roughnessMap } = getMachinedTextures();

    // Premium CNC Machined Alloy Steel Material (20MnCr5 / EN353)
    const machinedSteelMat = new THREE.MeshStandardMaterial({
      color: 0xced6e0,
      metalness: 0.95,
      roughness: 0.24,
      normalMap: normalMap,
      normalScale: new THREE.Vector2(0.25, 0.25),
      roughnessMap: roughnessMap,
      envMapIntensity: 1.6,
    });

    // Darker inner bore / ground journal material
    const groundSteelMat = new THREE.MeshStandardMaterial({
      color: 0x9aa4b2,
      metalness: 0.92,
      roughness: 0.16,
      envMapIntensity: 1.4,
    });

    // Chamfered polished lip highlight
    const polishedLipMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.98,
      roughness: 0.12,
    });

    if (type === 'gear') {
      // PRECISION TRANSMISSION DRIVE GEAR
      const gearGroup = new THREE.Group();

      // Main Outer Gear Rim
      const rimGeom = new THREE.CylinderGeometry(2.1, 2.1, 0.75, 64);
      const rimMesh = new THREE.Mesh(rimGeom, machinedSteelMat);
      rimMesh.castShadow = true;
      rimMesh.receiveShadow = true;
      gearGroup.add(rimMesh);

      // Helical/Spur Gear Teeth (32 high-precision involute teeth)
      const teethCount = 32;
      const toothGeom = new THREE.BoxGeometry(0.22, 0.74, 0.42);
      for (let i = 0; i < teethCount; i++) {
        const angle = (i / teethCount) * Math.PI * 2;
        const tooth = new THREE.Mesh(toothGeom, machinedSteelMat);
        tooth.position.x = Math.cos(angle) * 2.22;
        tooth.position.z = Math.sin(angle) * 2.22;
        tooth.rotation.y = -angle;
        tooth.castShadow = true;
        gearGroup.add(tooth);
      }

      // Front & Back Chamfered Bevel Rings
      const bevelTopGeom = new THREE.TorusGeometry(2.08, 0.04, 16, 64);
      bevelTopGeom.rotateX(Math.PI / 2);
      const bevelTop = new THREE.Mesh(bevelTopGeom, polishedLipMat);
      bevelTop.position.y = 0.375;
      gearGroup.add(bevelTop);

      const bevelBottom = bevelTop.clone();
      bevelBottom.position.y = -0.375;
      gearGroup.add(bevelBottom);

      // Stepped Inner Flange (Weight-reduction web)
      const webGeom = new THREE.CylinderGeometry(1.6, 1.6, 0.4, 48);
      const webMesh = new THREE.Mesh(webGeom, machinedSteelMat);
      webMesh.castShadow = true;
      gearGroup.add(webMesh);

      // 6 Precision Weight-Reduction / Balancing Pocket Holes
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const pocketGeom = new THREE.CylinderGeometry(0.25, 0.25, 0.45, 24);
        const pocketMat = new THREE.MeshBasicMaterial({ color: 0x07090d });
        const pocket = new THREE.Mesh(pocketGeom, pocketMat);
        pocket.position.set(Math.cos(a) * 1.15, 0, Math.sin(a) * 1.15);
        gearGroup.add(pocket);
      }

      // Central Hub Boss
      const hubGeom = new THREE.CylinderGeometry(0.85, 0.85, 0.95, 48);
      const hubMesh = new THREE.Mesh(hubGeom, groundSteelMat);
      hubMesh.castShadow = true;
      gearGroup.add(hubMesh);

      // Center Splined Drive Bore
      const boreGeom = new THREE.CylinderGeometry(0.48, 0.48, 1.0, 32);
      const boreMat = new THREE.MeshBasicMaterial({ color: 0x05070a });
      const bore = new THREE.Mesh(boreGeom, boreMat);
      gearGroup.add(bore);

      // 6 Involute Splines inside Bore
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const splineGeom = new THREE.BoxGeometry(0.1, 0.98, 0.12);
        const spline = new THREE.Mesh(splineGeom, polishedLipMat);
        spline.position.set(Math.cos(a) * 0.45, 0, Math.sin(a) * 0.45);
        spline.rotation.y = -a;
        gearGroup.add(spline);
      }

      // Tilt slightly toward camera for dynamic industrial hero stance
      gearGroup.rotation.x = 0.45;
      gearGroup.rotation.z = -0.15;
      root.add(gearGroup);

    } else if (type === 'sleeve') {
      // SYNCHRONIZER HUB SLEEVE
      const sleeveGroup = new THREE.Group();

      // Outer Main Cylinder with Detent Ring
      const sleeveGeom = new THREE.CylinderGeometry(1.85, 1.85, 1.1, 64);
      const sleeveMesh = new THREE.Mesh(sleeveGeom, machinedSteelMat);
      sleeveMesh.castShadow = true;
      sleeveGroup.add(sleeveMesh);

      // Central Shifting Fork Annular Channel
      const grooveGeom = new THREE.CylinderGeometry(1.55, 1.55, 0.35, 48);
      const grooveMesh = new THREE.Mesh(grooveGeom, groundSteelMat);
      sleeveGroup.add(grooveMesh);

      // Synchro Dog Teeth on perimeter top & bottom (24 teeth each)
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        const toothGeom = new THREE.BoxGeometry(0.12, 0.22, 0.16);
        const topTooth = new THREE.Mesh(toothGeom, polishedLipMat);
        topTooth.position.set(Math.cos(a) * 1.9, 0.48, Math.sin(a) * 1.9);
        topTooth.rotation.y = -a;
        sleeveGroup.add(topTooth);

        const botTooth = topTooth.clone();
        botTooth.position.y = -0.48;
        sleeveGroup.add(botTooth);
      }

      // Center Bore
      const centerBore = new THREE.CylinderGeometry(1.15, 1.15, 1.2, 32);
      const boreMat = new THREE.MeshBasicMaterial({ color: 0x05070a });
      const bore = new THREE.Mesh(centerBore, boreMat);
      sleeveGroup.add(bore);

      sleeveGroup.rotation.x = 0.55;
      sleeveGroup.rotation.z = -0.1;
      root.add(sleeveGroup);

    } else if (type === 'hub') {
      // AUTOMOTIVE SPLINED TRANSMISSION DRIVE HUB
      const hubGroup = new THREE.Group();

      // Main Outer Flange Ring
      const outerFlange = new THREE.CylinderGeometry(2.0, 2.0, 0.45, 64);
      const flangeMesh = new THREE.Mesh(outerFlange, machinedSteelMat);
      flangeMesh.castShadow = true;
      hubGroup.add(flangeMesh);

      // Chamfer ring
      const bevelFlange = new THREE.TorusGeometry(1.98, 0.04, 16, 64);
      bevelFlange.rotateX(Math.PI / 2);
      const bevelMesh = new THREE.Mesh(bevelFlange, polishedLipMat);
      bevelMesh.position.y = 0.225;
      hubGroup.add(bevelMesh);

      // Stepped Pilot Journal (Ground OD)
      const pilotBoss = new THREE.CylinderGeometry(1.2, 1.2, 0.85, 48);
      const pilotMesh = new THREE.Mesh(pilotBoss, groundSteelMat);
      pilotMesh.position.y = 0.35;
      pilotMesh.castShadow = true;
      hubGroup.add(pilotMesh);

      // 6 Precision Bolt Pitch Holes (PCD)
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const boltHole = new THREE.CylinderGeometry(0.18, 0.18, 0.6, 24);
        const boltMat = new THREE.MeshBasicMaterial({ color: 0x05070a });
        const hole = new THREE.Mesh(boltHole, boltMat);
        hole.position.set(Math.cos(a) * 1.6, 0, Math.sin(a) * 1.6);
        hubGroup.add(hole);
      }

      // Internal Broached Spline Bore
      const centerBore = new THREE.CylinderGeometry(0.55, 0.55, 1.4, 32);
      const boreMat = new THREE.MeshBasicMaterial({ color: 0x05070a });
      const bore = new THREE.Mesh(centerBore, boreMat);
      bore.position.y = 0.2;
      hubGroup.add(bore);

      // 12 Internal Broached Spline Teeth
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const splineTeeth = new THREE.BoxGeometry(0.08, 1.3, 0.1);
        const stMesh = new THREE.Mesh(splineTeeth, polishedLipMat);
        stMesh.position.set(Math.cos(a) * 0.52, 0.2, Math.sin(a) * 0.52);
        stMesh.rotation.y = -a;
        hubGroup.add(stMesh);
      }

      hubGroup.rotation.x = 0.48;
      hubGroup.rotation.z = -0.15;
      root.add(hubGroup);

    } else {
      // STEPPED GEAR CRANK & TRANSMISSION PINION SHAFT
      const shaftGroup = new THREE.Group();

      // Main Center Bearing Journal
      const journal1 = new THREE.CylinderGeometry(0.7, 0.7, 1.4, 48);
      const j1Mesh = new THREE.Mesh(journal1, groundSteelMat);
      j1Mesh.castShadow = true;
      shaftGroup.add(j1Mesh);

      // Integrated Drive Pinion Gear
      const pinionGeom = new THREE.CylinderGeometry(1.4, 1.4, 0.7, 48);
      const pinionMesh = new THREE.Mesh(pinionGeom, machinedSteelMat);
      pinionMesh.position.y = 0.9;
      pinionMesh.castShadow = true;
      shaftGroup.add(pinionMesh);

      // Pinion Teeth (16 teeth)
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const pTooth = new THREE.BoxGeometry(0.18, 0.68, 0.28);
        const toothMesh = new THREE.Mesh(pTooth, machinedSteelMat);
        toothMesh.position.set(Math.cos(a) * 1.48, 0.9, Math.sin(a) * 1.48);
        toothMesh.rotation.y = -a;
        shaftGroup.add(toothMesh);
      }

      // Lower Stepped Spline Shaft
      const splineStem = new THREE.CylinderGeometry(0.5, 0.5, 1.2, 32);
      const splineStemMesh = new THREE.Mesh(splineStem, machinedSteelMat);
      splineStemMesh.position.y = -1.1;
      splineStemMesh.castShadow = true;
      shaftGroup.add(splineStemMesh);

      // Spline Ribs
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const rib = new THREE.BoxGeometry(0.08, 0.95, 0.12);
        const ribMesh = new THREE.Mesh(rib, polishedLipMat);
        ribMesh.position.set(Math.cos(a) * 0.54, -1.1, Math.sin(a) * 0.54);
        ribMesh.rotation.y = -a;
        shaftGroup.add(ribMesh);
      }

      shaftGroup.rotation.x = 0.4;
      shaftGroup.rotation.z = -0.3;
      root.add(shaftGroup);
    }

    return root;
  };

  useEffect(() => {
    if (!containerRef.current) return;

    const width = containerRef.current.clientWidth || 550;
    const height = containerRef.current.clientHeight || 520;

    // SCENE
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // CAMERA
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(4.0, 2.6, 4.4);
    camera.lookAt(0, 0.1, 0);
    cameraRef.current = camera;

    // WEBGL RENDERER
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    rendererRef.current = renderer;

    containerRef.current.replaceChildren(renderer.domElement);

    // AUTOMOTIVE PRECISION LIGHTING SUITE
    // 1. Soft Warm Metallic Key Light
    const keyLight = new THREE.DirectionalLight(0xfffaed, 3.2);
    keyLight.position.set(6, 8, 7);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    // 2. Cool Sky Fill Light
    const fillLight = new THREE.DirectionalLight(0xcfdbe8, 1.4);
    fillLight.position.set(-6, 3, 5);
    scene.add(fillLight);

    // 3. Sharp Chamfer Edge/Rim Kicker Light (gives that brilliant CNC machined bevel glint)
    const rimLight = new THREE.DirectionalLight(0xffffff, 3.5);
    rimLight.position.set(-4, -2, -6);
    scene.add(rimLight);

    // 4. Overhead Strip Softbox Light
    const topStrip = new THREE.DirectionalLight(0xffffff, 1.8);
    topStrip.position.set(0, 7, -2);
    scene.add(topStrip);

    // 5. Subtle Ambient Radiosity
    const ambient = new THREE.AmbientLight(0x28303d, 1.1);
    scene.add(ambient);

    // Subtle Ground Shadow Catcher
    const groundGeom = new THREE.PlaneGeometry(16, 16);
    const groundMat = new THREE.ShadowMaterial({ opacity: 0.45 });
    const ground = new THREE.Mesh(groundGeom, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -1.9;
    ground.receiveShadow = true;
    scene.add(ground);

    // Faint circular CAD coordinate floor grid
    const polarGrid = new THREE.PolarGridHelper(3.8, 16, 6, 48, 0x3b4252, 0x18202c);
    polarGrid.position.y = -1.89;
    scene.add(polarGrid);

    // Part Root Group
    const partGroup = new THREE.Group();
    scene.add(partGroup);
    partGroupRef.current = partGroup;

    // Add initial geometry
    const meshGroup = buildComponent(activePartType);
    partGroup.add(meshGroup);

    // Responsive Resize Handler
    const handleResize = () => {
      if (!containerRef.current || !rendererRef.current || !cameraRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(containerRef.current);

    // Animation Loop
    const animate = () => {
      animFrameId.current = requestAnimationFrame(animate);

      if (partGroupRef.current) {
        if (!isDraggingRef.current) {
          // Slow, smooth studio presentation rotation
          partGroupRef.current.rotation.y += 0.0045;
        } else {
          partGroupRef.current.rotation.y += angularVelocity.current.y;
          partGroupRef.current.rotation.x += angularVelocity.current.x;
          angularVelocity.current.x *= 0.92;
          angularVelocity.current.y *= 0.92;
        }
      }

      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
    };

    animate();

    return () => {
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
      resizeObserver.disconnect();
      renderer.dispose();
    };
  }, []);

  // Update component when activePartType changes
  useEffect(() => {
    if (!partGroupRef.current) return;

    while (partGroupRef.current.children.length > 0) {
      const obj = partGroupRef.current.children[0];
      partGroupRef.current.remove(obj);
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
      }
    }

    const newMesh = buildComponent(activePartType);
    partGroupRef.current.add(newMesh);
  }, [activePartType]);

  // Pointer / Touch Orbit Handlers
  const handlePointerDown = (e: React.PointerEvent) => {
    isDraggingRef.current = true;
    setIsInteracting(true);
    previousPointer.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current || !partGroupRef.current) return;

    const deltaX = e.clientX - previousPointer.current.x;
    const deltaY = e.clientY - previousPointer.current.y;

    angularVelocity.current = {
      x: deltaY * 0.005,
      y: deltaX * 0.005,
    };

    partGroupRef.current.rotation.y += deltaX * 0.007;
    partGroupRef.current.rotation.x += deltaY * 0.007;
    partGroupRef.current.rotation.x = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, partGroupRef.current.rotation.x));

    previousPointer.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
    setTimeout(() => setIsInteracting(false), 2000);
  };

  return (
    <div className="relative w-full h-[520px] sm:h-[600px] lg:h-[660px] flex items-center justify-center select-none">
      
      {/* 1. Subtle Industrial Environment Backdrops (No neon, no excessive particles) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Soft radial lighting directly highlighting the component */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] bg-gradient-to-tr from-yellow-600/10 via-zinc-400/5 to-transparent rounded-full blur-3xl opacity-60" />
        
        {/* Faint CAD drawing blueprint lines */}
        <svg 
          className="absolute inset-0 w-full h-full opacity-20 text-zinc-700" 
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern id="cad-grid-pattern" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#cad-grid-pattern)" />
          {/* Engineering Pitch Circles */}
          <circle cx="50%" cy="50%" r="200" fill="none" stroke="currentColor" strokeWidth="0.8" strokeDasharray="6 4" />
          <circle cx="50%" cy="50%" r="130" fill="none" stroke="currentColor" strokeWidth="0.6" strokeDasharray="3 3" />
          <circle cx="50%" cy="50%" r="70" fill="none" stroke="currentColor" strokeWidth="0.8" />
          {/* Center Crosshairs */}
          <line x1="8%" y1="50%" x2="92%" y2="50%" stroke="currentColor" strokeWidth="0.7" strokeDasharray="12 4 3 4" />
          <line x1="50%" y1="8%" x2="50%" y2="92%" stroke="currentColor" strokeWidth="0.7" strokeDasharray="12 4 3 4" />
        </svg>
      </div>

      {/* 2. Main 3D WebGL Canvas Container */}
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className="w-full h-full cursor-grab active:cursor-grabbing touch-none z-10"
        title="Click and drag to rotate component in 3D"
      />

      {/* 3. Real Engineering Technical Callouts (Section 2) */}
      <div className="absolute inset-0 pointer-events-none z-20">
        
        {/* Top-Left Callout: PRECISION COMPONENT */}
        <div className="absolute top-6 left-2 sm:left-4 max-w-[220px] bg-[#0c0f15]/80 p-2.5 border border-[#1e2533] backdrop-blur-sm">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-yellow-500 rounded-none" />
            <span className="text-[11px] font-mono-tech font-bold text-white uppercase tracking-wider">
              PRECISION COMPONENT
            </span>
          </div>
          <div className="text-[10px] font-mono-tech text-zinc-400 mt-1 leading-tight">
            Case-Hardened 20MnCr5 • ±0.005 mm
          </div>
          {/* Thin technical leader line pointing toward component */}
          <svg className="w-20 h-6 text-zinc-500 hidden sm:block mt-1" viewBox="0 0 80 24">
            <polyline points="0,2 50,2 75,22" fill="none" stroke="#eab308" strokeWidth="1" strokeDasharray="3 2" />
            <circle cx="75" cy="22" r="2" fill="#eab308" />
          </svg>
        </div>

        {/* Top-Right Callout: CNC MACHINED */}
        <div className="absolute top-6 right-2 sm:right-4 text-right max-w-[220px] bg-[#0c0f15]/80 p-2.5 border border-[#1e2533] backdrop-blur-sm">
          <div className="flex items-center justify-end gap-1.5">
            <span className="text-[11px] font-mono-tech font-bold text-white uppercase tracking-wider">
              CNC MACHINED
            </span>
            <span className="w-1.5 h-1.5 bg-yellow-500 rounded-none" />
          </div>
          <div className="text-[10px] font-mono-tech text-zinc-400 mt-1 leading-tight">
            Twin-Spindle Lathe &amp; Hobbed Splines
          </div>
          {/* Thin technical leader line */}
          <svg className="w-20 h-6 text-zinc-500 hidden sm:block mt-1 ml-auto" viewBox="0 0 80 24">
            <polyline points="80,2 30,2 5,22" fill="none" stroke="#eab308" strokeWidth="1" strokeDasharray="3 2" />
            <circle cx="5" cy="22" r="2" fill="#eab308" />
          </svg>
        </div>

        {/* Bottom-Left Callout: AUTOMOTIVE APPLICATION */}
        <div className="absolute bottom-16 left-2 sm:left-4 max-w-[220px] bg-[#0c0f15]/80 p-2.5 border border-[#1e2533] backdrop-blur-sm">
          {/* Thin leader line */}
          <svg className="w-20 h-6 text-zinc-500 hidden sm:block mb-1" viewBox="0 0 80 24">
            <polyline points="75,2 50,22 0,22" fill="none" stroke="#eab308" strokeWidth="1" strokeDasharray="3 2" />
            <circle cx="75" cy="2" r="2" fill="#eab308" />
          </svg>
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-yellow-500 rounded-none" />
            <span className="text-[11px] font-mono-tech font-bold text-white uppercase tracking-wider">
              AUTOMOTIVE APPLICATION
            </span>
          </div>
          <div className="text-[10px] font-mono-tech text-zinc-400 mt-1 leading-tight">
            Transmission, Drivetrain &amp; Chassis Systems
          </div>
        </div>

        {/* Bottom-Right Callout: ENGINEERED FOR CONSISTENCY */}
        <div className="absolute bottom-16 right-2 sm:right-4 text-right max-w-[220px] bg-[#0c0f15]/80 p-2.5 border border-[#1e2533] backdrop-blur-sm">
          {/* Thin leader line */}
          <svg className="w-20 h-6 text-zinc-500 hidden sm:block mb-1 ml-auto" viewBox="0 0 80 24">
            <polyline points="5,2 30,22 80,22" fill="none" stroke="#eab308" strokeWidth="1" strokeDasharray="3 2" />
            <circle cx="5" cy="2" r="2" fill="#eab308" />
          </svg>
          <div className="flex items-center justify-end gap-1.5">
            <span className="text-[11px] font-mono-tech font-bold text-white uppercase tracking-wider">
              ENGINEERED FOR CONSISTENCY
            </span>
            <span className="w-1.5 h-1.5 bg-yellow-500 rounded-none" />
          </div>
          <div className="text-[10px] font-mono-tech text-zinc-400 mt-1 leading-tight">
            Cpk &gt; 1.67 • 100% CMM Metrology Verified
          </div>
        </div>

      </div>

      {/* 4. Component Switcher Controls (Restrained & High-End) */}
      <div className="absolute bottom-3 inset-x-0 z-30 flex items-center justify-between px-3 sm:px-6 pointer-events-auto">
        
        {/* Component Selector Tabs */}
        <div className="inline-flex items-center gap-1 p-1 bg-[#090c12]/95 border border-[#1e2533] backdrop-blur-md">
          <button
            onClick={() => setActivePartType('gear')}
            className={`px-3 py-1.5 text-[11px] font-mono-tech uppercase tracking-wider transition-all ${
              activePartType === 'gear'
                ? 'bg-yellow-500 text-black font-bold'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Drive Gear
          </button>
          <button
            onClick={() => setActivePartType('hub')}
            className={`px-3 py-1.5 text-[11px] font-mono-tech uppercase tracking-wider transition-all ${
              activePartType === 'hub'
                ? 'bg-yellow-500 text-black font-bold'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Splined Hub
          </button>
          <button
            onClick={() => setActivePartType('shaft')}
            className={`px-3 py-1.5 text-[11px] font-mono-tech uppercase tracking-wider transition-all ${
              activePartType === 'shaft'
                ? 'bg-yellow-500 text-black font-bold'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Pinion Shaft
          </button>
          <button
            onClick={() => setActivePartType('sleeve')}
            className={`px-3 py-1.5 text-[11px] font-mono-tech uppercase tracking-wider transition-all ${
              activePartType === 'sleeve'
                ? 'bg-yellow-500 text-black font-bold'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Hub Sleeve
          </button>
        </div>

        {/* Orbit Hint */}
        <div className="hidden sm:flex items-center gap-1.5 text-[10px] font-mono-tech text-zinc-400 uppercase tracking-wider bg-[#090c12]/90 px-2.5 py-1.5 border border-[#1a202c]">
          <RotateCw className="w-3 h-3 text-yellow-500" />
          <span>Interactive 3D • Drag to Orbit</span>
        </div>

      </div>

    </div>
  );
}
