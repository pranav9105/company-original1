import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { ComponentId, MaterialId } from '../types';
import { MATERIALS, AUTOMOTIVE_PARTS } from '../data/manufacturingData';
import { 
  RotateCw, 
  Layers, 
  Eye, 
  ZoomIn, 
  ZoomOut, 
  Maximize2, 
  Minimize2, 
  Camera, 
  Sliders, 
  Ruler, 
  Sparkles,
  CheckCircle2,
  Cpu
} from 'lucide-react';

interface PartViewer3DProps {
  selectedPartId: ComponentId;
  selectedMaterialId: MaterialId;
  onSelectPart?: (id: ComponentId) => void;
  onSelectMaterial?: (id: MaterialId) => void;
  className?: string;
  compact?: boolean;
}

export default function PartViewer3D({
  selectedPartId,
  selectedMaterialId,
  onSelectPart,
  onSelectMaterial,
  className = '',
  compact = false
}: PartViewer3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const groupRef = useRef<THREE.Group | null>(null);
  const animFrameId = useRef<number | null>(null);

  // View settings
  const [isRotating, setIsRotating] = useState(true);
  const [viewMode, setViewMode] = useState<'solid' | 'wireframe' | 'cutaway' | 'calipers'>('solid');
  const [exploded, setExploded] = useState(false);
  const [isInspectOpen, setIsInspectOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [renderStats, setRenderStats] = useState({ triangles: 0, fps: 60 });
  const [copiedSnapshot, setCopiedSnapshot] = useState(false);

  // Mouse interaction state
  const isDraggingRef = useRef(false);
  const previousMousePosition = useRef({ x: 0, y: 0 });
  const rotationVelocity = useRef({ x: 0, y: 0.005 });
  const zoomLevelRef = useRef(3.5);

  const currentPart = AUTOMOTIVE_PARTS.find(p => p.id === selectedPartId) || AUTOMOTIVE_PARTS[0];
  const currentMaterial = MATERIALS.find(m => m.id === selectedMaterialId) || MATERIALS[0];

  // Camera Presets & Reset
  const handleResetView = () => {
    if (!cameraRef.current || !groupRef.current) return;
    zoomLevelRef.current = 3.5;
    cameraRef.current.position.set(3.2, 2.4, 3.2);
    cameraRef.current.lookAt(0, 0, 0);
    groupRef.current.rotation.set(0, 0, 0);
    rotationVelocity.current = { x: 0, y: 0.005 };
  };

  const handleCameraPreset = (preset: 'front' | 'side' | 'top') => {
    if (!cameraRef.current || !groupRef.current) return;
    setIsRotating(false);
    groupRef.current.rotation.set(0, 0, 0);
    if (preset === 'front') {
      cameraRef.current.position.set(0, 0.2, 4.2);
    } else if (preset === 'side') {
      cameraRef.current.position.set(4.2, 0.2, 0);
    } else if (preset === 'top') {
      cameraRef.current.position.set(0, 4.4, 0.01);
    }
    cameraRef.current.lookAt(0, 0, 0);
  };

  // Helper to create realistic Three.js material
  const createPbrMaterial = useCallback((matId: MaterialId, wireframe: boolean = false) => {
    const matConfig = MATERIALS.find(m => m.id === matId) || MATERIALS[0];
    const color = new THREE.Color(matConfig.colorHex);

    if (wireframe) {
      return new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        wireframe: true,
        roughness: 0.2,
        metalness: 0.9,
      });
    }

    return new THREE.MeshStandardMaterial({
      color: color,
      roughness: matConfig.roughness,
      metalness: matConfig.metalness,
      envMapIntensity: 1.4,
    });
  }, []);

  // Build the 3D geometry based on selected automotive part
  const buildPartGeometry = useCallback((partId: ComponentId, mat: THREE.Material, isExploded: boolean, isCutaway: boolean) => {
    const root = new THREE.Group();
    const clipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);

    // Apply clipping if cutaway view is active
    if (isCutaway && mat instanceof THREE.MeshStandardMaterial) {
      mat.clippingPlanes = [clipPlane];
      mat.clipShadows = true;
    } else if (mat instanceof THREE.MeshStandardMaterial) {
      mat.clippingPlanes = [];
    }

    if (partId === 'gear-blank') {
      // DRIVE GEAR BLANK WITH TEETH & SPLINE
      const gearGroup = new THREE.Group();

      // Main Outer Rim
      const rimGeom = new THREE.CylinderGeometry(1.6, 1.6, 0.6, 64);
      const rimMesh = new THREE.Mesh(rimGeom, mat);
      rimMesh.castShadow = true;
      rimMesh.receiveShadow = true;
      gearGroup.add(rimMesh);

      // Gear teeth (32 teeth around perimeter)
      const toothCount = 30;
      const toothGeom = new THREE.BoxGeometry(0.18, 0.58, 0.32);
      for (let i = 0; i < toothCount; i++) {
        const angle = (i / toothCount) * Math.PI * 2;
        const toothMesh = new THREE.Mesh(toothGeom, mat);
        toothMesh.position.x = Math.cos(angle) * 1.68;
        toothMesh.position.z = Math.sin(angle) * 1.68;
        toothMesh.rotation.y = -angle;
        toothMesh.castShadow = true;
        gearGroup.add(toothMesh);
      }

      // Stepped Inner Hub
      const hubGeom = new THREE.CylinderGeometry(1.1, 1.1, 0.75, 48);
      const hubMesh = new THREE.Mesh(hubGeom, mat);
      hubMesh.castShadow = true;
      gearGroup.add(hubMesh);

      // Central Bore Hole Ring (Darker contrast interior)
      const innerBoreGeom = new THREE.CylinderGeometry(0.55, 0.55, 0.78, 32);
      const innerBoreMat = new THREE.MeshStandardMaterial({
        color: 0x18181b,
        roughness: 0.4,
        metalness: 0.9,
      });
      const boreMesh = new THREE.Mesh(innerBoreGeom, innerBoreMat);
      gearGroup.add(boreMesh);

      // Drive Spline Keyway Pins
      for (let i = 0; i < 6; i++) {
        const splineGeom = new THREE.BoxGeometry(0.1, 0.77, 0.16);
        const splineMesh = new THREE.Mesh(splineGeom, mat);
        const a = (i / 6) * Math.PI * 2;
        splineMesh.position.x = Math.cos(a) * 0.54;
        splineMesh.position.z = Math.sin(a) * 0.54;
        splineMesh.rotation.y = -a;
        gearGroup.add(splineMesh);
      }

      // Weight reduction lightening pockets
      for (let i = 0; i < 4; i++) {
        const pocketGeom = new THREE.CylinderGeometry(0.18, 0.18, 0.7, 24);
        const pocketMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.6 });
        const pMesh = new THREE.Mesh(pocketGeom, pocketMat);
        const a = (i / 4) * Math.PI * 2;
        pMesh.position.x = Math.cos(a) * 0.95;
        pMesh.position.z = Math.sin(a) * 0.95;
        gearGroup.add(pMesh);
      }

      root.add(gearGroup);

    } else if (partId === 'hub-sleeve') {
      // SYNCHRONIZER HUB SLEEVE
      const sleeveGroup = new THREE.Group();

      // Outer Main Body with Shift Channel
      const topCollar = new THREE.CylinderGeometry(1.35, 1.35, 0.28, 48);
      const m1 = new THREE.Mesh(topCollar, mat);
      m1.position.y = isExploded ? 0.35 : 0.2;
      sleeveGroup.add(m1);

      const bottomCollar = new THREE.CylinderGeometry(1.35, 1.35, 0.28, 48);
      const m2 = new THREE.Mesh(bottomCollar, mat);
      m2.position.y = isExploded ? -0.35 : -0.2;
      sleeveGroup.add(m2);

      // Center Selector Fork Groove (Recessed)
      const centerGroove = new THREE.CylinderGeometry(1.05, 1.05, 0.22, 48);
      const m3 = new THREE.Mesh(centerGroove, mat);
      sleeveGroup.add(m3);

      // External Engaging Spline Teeth
      const count = 36;
      const teethGeom = new THREE.BoxGeometry(0.08, 0.25, 0.12);
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        const t1 = new THREE.Mesh(teethGeom, mat);
        t1.position.set(Math.cos(a) * 1.38, isExploded ? 0.35 : 0.2, Math.sin(a) * 1.38);
        t1.rotation.y = -a;
        sleeveGroup.add(t1);

        const t2 = new THREE.Mesh(teethGeom, mat);
        t2.position.set(Math.cos(a) * 1.38, isExploded ? -0.35 : -0.2, Math.sin(a) * 1.38);
        t2.rotation.y = -a;
        sleeveGroup.add(t2);
      }

      // Internal Synchronizer Ring Cone
      const coneGeom = new THREE.CylinderGeometry(0.78, 0.85, 0.65, 32);
      const coneMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.3, metalness: 0.8 });
      const coneMesh = new THREE.Mesh(coneGeom, coneMat);
      sleeveGroup.add(coneMesh);

      root.add(sleeveGroup);

    } else if (partId === 'speedo-adapter') {
      // SPEEDO BODY ADAPTER & SPINDLE
      const speedoGroup = new THREE.Group();

      // Hexagonal Wrench Nut Collar
      const hexGeom = new THREE.CylinderGeometry(0.9, 0.9, 0.35, 6);
      const hexMesh = new THREE.Mesh(hexGeom, mat);
      hexMesh.position.y = isExploded ? 0.4 : 0.2;
      speedoGroup.add(hexMesh);

      // Threaded Stem (Simulated with threaded ring discs)
      const stemGeom = new THREE.CylinderGeometry(0.65, 0.65, 1.1, 32);
      const stemMesh = new THREE.Mesh(stemGeom, mat);
      stemMesh.position.y = isExploded ? -0.5 : -0.4;
      speedoGroup.add(stemMesh);

      for (let i = 0; i < 7; i++) {
        const ringGeom = new THREE.TorusGeometry(0.66, 0.02, 8, 32);
        const ringMesh = new THREE.Mesh(ringGeom, mat);
        ringMesh.rotation.x = Math.PI / 2;
        ringMesh.position.y = (isExploded ? -0.5 : -0.4) - 0.35 + i * 0.1;
        speedoGroup.add(ringMesh);
      }

      // Dual O-ring Grooves with Black Nitrile O-rings
      const oRingMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.9, metalness: 0.05 });
      const o1 = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.055, 12, 32), oRingMat);
      o1.rotation.x = Math.PI / 2;
      o1.position.y = (isExploded ? -0.5 : -0.4) + 0.42;
      speedoGroup.add(o1);

      // Top Sensor Spindle Flange
      const topSpindle = new THREE.CylinderGeometry(0.4, 0.45, 0.8, 32);
      const topMesh = new THREE.Mesh(topSpindle, mat);
      topMesh.position.y = isExploded ? 1.0 : 0.7;
      speedoGroup.add(topMesh);

      // Cross-drilled oil lube gallery hole
      const holeGeom = new THREE.CylinderGeometry(0.08, 0.08, 0.75, 16);
      const holeMat = new THREE.MeshBasicMaterial({ color: 0x050507 });
      const holeMesh = new THREE.Mesh(holeGeom, holeMat);
      holeMesh.rotation.z = Math.PI / 2;
      holeMesh.position.y = isExploded ? 0.4 : 0.2;
      speedoGroup.add(holeMesh);

      root.add(speedoGroup);

    } else if (partId === 'shift-rail') {
      // PRECISION TRANSMISSION SHIFT RAIL
      const railGroup = new THREE.Group();

      // Main Long Ground Rod
      const rodGeom = new THREE.CylinderGeometry(0.24, 0.24, 3.4, 36);
      const rodMesh = new THREE.Mesh(rodGeom, mat);
      railGroup.add(rodMesh);

      // Milled detent notches (3 selector positions)
      for (let i = -1; i <= 1; i++) {
        const notchGeom = new THREE.CylinderGeometry(0.12, 0.12, 0.28, 16);
        const notchMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.15, metalness: 0.95 });
        const notchMesh = new THREE.Mesh(notchGeom, notchMat);
        notchMesh.rotation.z = Math.PI / 2;
        notchMesh.position.set(0.16, i * 0.48, 0);
        railGroup.add(notchMesh);
      }

      // Milled selector flat section
      const flatGeom = new THREE.BoxGeometry(0.12, 0.6, 0.38);
      const flatMesh = new THREE.Mesh(flatGeom, mat);
      flatMesh.position.set(0.16, 1.1, 0);
      railGroup.add(flatMesh);

      // Interlock Pin Cross Holes
      const pinHole = new THREE.CylinderGeometry(0.06, 0.06, 0.52, 16);
      const pinHoleMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
      const pinMesh = new THREE.Mesh(pinHole, pinHoleMat);
      pinMesh.rotation.x = Math.PI / 2;
      pinMesh.position.y = -1.1;
      railGroup.add(pinMesh);

      // Chamfered End Caps
      const capTop = new THREE.ConeGeometry(0.24, 0.15, 32);
      const capMesh1 = new THREE.Mesh(capTop, mat);
      capMesh1.position.y = 1.75;
      railGroup.add(capMesh1);

      const capBottom = new THREE.ConeGeometry(0.24, 0.15, 32);
      const capMesh2 = new THREE.Mesh(capBottom, mat);
      capMesh2.rotation.x = Math.PI;
      capMesh2.position.y = -1.75;
      railGroup.add(capMesh2);

      root.add(railGroup);

    } else if (partId === 'damper-rod') {
      // CYLINDER DAMPER PISTON ROD
      const damperGroup = new THREE.Group();

      // Main Mirror Chrome Rod
      const rodGeom = new THREE.CylinderGeometry(0.35, 0.35, 2.6, 40);
      const rodMesh = new THREE.Mesh(rodGeom, mat);
      damperGroup.add(rodMesh);

      // Threaded Top Eyelet Stud
      const studGeom = new THREE.CylinderGeometry(0.22, 0.22, 0.6, 32);
      const studMesh = new THREE.Mesh(studGeom, mat);
      studMesh.position.y = isExploded ? 1.75 : 1.55;
      damperGroup.add(studMesh);

      // Piston Head & Valve Washer Stack
      const pistonGeom = new THREE.CylinderGeometry(0.72, 0.72, 0.35, 36);
      const pistonMesh = new THREE.Mesh(pistonGeom, mat);
      pistonMesh.position.y = isExploded ? -1.65 : -1.35;
      damperGroup.add(pistonMesh);

      // Teflon/Bronze Wear Guide Band
      const bandGeom = new THREE.CylinderGeometry(0.73, 0.73, 0.14, 36);
      const bandMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.3, metalness: 0.8 });
      const bandMesh = new THREE.Mesh(bandGeom, bandMat);
      bandMesh.position.y = isExploded ? -1.65 : -1.35;
      damperGroup.add(bandMesh);

      // Retention Locknut
      const nutGeom = new THREE.CylinderGeometry(0.38, 0.38, 0.2, 6);
      const nutMesh = new THREE.Mesh(nutGeom, mat);
      nutMesh.position.y = isExploded ? -2.05 : -1.58;
      damperGroup.add(nutMesh);

      root.add(damperGroup);

    } else if (partId === 'flange-pin') {
      // FLANGE PIN & STEERING SPINDLE
      const flangeGroup = new THREE.Group();

      // Round Flange Plate
      const flangeGeom = new THREE.CylinderGeometry(1.4, 1.4, 0.26, 48);
      const flangeMesh = new THREE.Mesh(flangeGeom, mat);
      flangeMesh.position.y = isExploded ? 0.3 : 0;
      flangeGroup.add(flangeMesh);

      // 4 Precision Drilled Mounting Holes in Flange
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        const boltHole = new THREE.CylinderGeometry(0.12, 0.12, 0.3, 16);
        const boltMat = new THREE.MeshBasicMaterial({ color: 0x09090b });
        const bMesh = new THREE.Mesh(boltHole, boltMat);
        bMesh.position.set(Math.cos(a) * 0.98, isExploded ? 0.3 : 0, Math.sin(a) * 0.98);
        flangeGroup.add(bMesh);
      }

      // Precision 1:8 Ground Taper Spindle
      const taperGeom = new THREE.CylinderGeometry(0.48, 0.68, 1.5, 36);
      const taperMesh = new THREE.Mesh(taperGeom, mat);
      taperMesh.position.y = isExploded ? -1.1 : -0.85;
      flangeGroup.add(taperMesh);

      // Threaded End Stud for Castle Nut
      const endThreadGeom = new THREE.CylinderGeometry(0.35, 0.35, 0.55, 32);
      const endMesh = new THREE.Mesh(endThreadGeom, mat);
      endMesh.position.y = isExploded ? -2.0 : -1.75;
      flangeGroup.add(endMesh);

      // Upper Ball Stud Journal
      const upperStudGeom = new THREE.CylinderGeometry(0.6, 0.6, 0.5, 36);
      const upperMesh = new THREE.Mesh(upperStudGeom, mat);
      upperMesh.position.y = isExploded ? 0.8 : 0.38;
      flangeGroup.add(upperMesh);

      root.add(flangeGroup);

    } else if (partId === 'gear-crankshaft') {
      // GEAR CRANK SHAFT
      const crankGroup = new THREE.Group();
      
      // Main Center Pin / Shaft
      const shaftGeom = new THREE.CylinderGeometry(0.38, 0.38, 3.2, 32);
      const shaftMesh = new THREE.Mesh(shaftGeom, mat);
      crankGroup.add(shaftMesh);

      // Integrated Drive Helical Gear on Crank
      const gearGeom = new THREE.CylinderGeometry(0.95, 0.95, 0.45, 48);
      const gearMesh = new THREE.Mesh(gearGeom, mat);
      gearMesh.position.y = isExploded ? 1.4 : 0.8;
      crankGroup.add(gearMesh);

      // Gear teeth
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2;
        const tooth = new THREE.BoxGeometry(0.12, 0.44, 0.18);
        const tMesh = new THREE.Mesh(tooth, mat);
        tMesh.position.set(Math.cos(a) * 1.0, isExploded ? 1.4 : 0.8, Math.sin(a) * 1.0);
        tMesh.rotation.y = -a;
        crankGroup.add(tMesh);
      }

      // Counterweight Lobes
      const webGeom = new THREE.BoxGeometry(1.2, 0.3, 0.7);
      const webMesh = new THREE.Mesh(webGeom, mat);
      webMesh.position.set(0.3, isExploded ? -0.4 : -0.2, 0);
      crankGroup.add(webMesh);

      // Offset Crankpin Journal
      const pinGeom = new THREE.CylinderGeometry(0.32, 0.32, 0.5, 32);
      const pinMesh = new THREE.Mesh(pinGeom, mat);
      pinMesh.position.set(0.6, isExploded ? -1.0 : -0.6, 0);
      crankGroup.add(pinMesh);

      root.add(crankGroup);

    } else if (partId === 'gear-drive') {
      // GEAR DRIVE
      const driveGroup = new THREE.Group();
      const outerRim = new THREE.CylinderGeometry(1.45, 1.45, 0.5, 48);
      const rimMesh = new THREE.Mesh(outerRim, mat);
      driveGroup.add(rimMesh);

      // Teeth
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        const tooth = new THREE.BoxGeometry(0.16, 0.48, 0.22);
        const tMesh = new THREE.Mesh(tooth, mat);
        tMesh.position.set(Math.cos(a) * 1.52, 0, Math.sin(a) * 1.52);
        tMesh.rotation.y = -a;
        driveGroup.add(tMesh);
      }

      // Keyed Center Bore
      const hubGeom = new THREE.CylinderGeometry(0.65, 0.65, 0.7, 32);
      const hubMesh = new THREE.Mesh(hubGeom, mat);
      hubMesh.position.y = isExploded ? 0.4 : 0;
      driveGroup.add(hubMesh);

      const boreHole = new THREE.CylinderGeometry(0.35, 0.35, 0.72, 24);
      const boreMat = new THREE.MeshBasicMaterial({ color: 0x09090b });
      const boreMesh = new THREE.Mesh(boreHole, boreMat);
      boreMesh.position.y = isExploded ? 0.4 : 0;
      driveGroup.add(boreMesh);

      root.add(driveGroup);

    } else if (partId === 'damper-piston') {
      // DAMPER ASSEMBLY PISTON
      const pistonGroup = new THREE.Group();
      const discGeom = new THREE.CylinderGeometry(1.1, 1.1, 0.38, 48);
      const discMesh = new THREE.Mesh(discGeom, mat);
      pistonGroup.add(discMesh);

      // Calibrated Metering Orifices
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const orificeGeom = new THREE.CylinderGeometry(0.1, 0.1, 0.4, 16);
        const orificeMat = new THREE.MeshBasicMaterial({ color: 0x09090b });
        const oMesh = new THREE.Mesh(orificeGeom, orificeMat);
        oMesh.position.set(Math.cos(a) * 0.65, 0, Math.sin(a) * 0.65);
        pistonGroup.add(oMesh);
      }

      // Guide Band Ring (Bronze/Teflon)
      const bandGeom = new THREE.CylinderGeometry(1.12, 1.12, 0.16, 48);
      const bandMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.25, metalness: 0.85 });
      const bandMesh = new THREE.Mesh(bandGeom, bandMat);
      bandMesh.position.y = isExploded ? 0.5 : 0;
      pistonGroup.add(bandMesh);

      root.add(pistonGroup);

    } else if (partId === 'cylinder-damper') {
      // CYLINDER DAMPER ASSEMBLY
      const cylGroup = new THREE.Group();

      // Outer Cylinder Body Tube
      const bodyTube = new THREE.CylinderGeometry(0.85, 0.85, 2.8, 36);
      const bodyMesh = new THREE.Mesh(bodyTube, mat);
      cylGroup.add(bodyMesh);

      // Piston Rod Extending Out
      const rodGeom = new THREE.CylinderGeometry(0.3, 0.3, 2.2, 32);
      const rodMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.12, metalness: 0.95 });
      const rodMesh = new THREE.Mesh(rodGeom, rodMat);
      rodMesh.position.y = isExploded ? 2.4 : 1.6;
      cylGroup.add(rodMesh);

      // Top Eyelet Bushing
      const eyeletGeom = new THREE.CylinderGeometry(0.5, 0.5, 0.3, 24);
      const eyeletMesh = new THREE.Mesh(eyeletGeom, mat);
      eyeletMesh.rotation.z = Math.PI / 2;
      eyeletMesh.position.y = isExploded ? 3.6 : 2.7;
      cylGroup.add(eyeletMesh);

      root.add(cylGroup);

    } else if (partId === 'cnc-turn-part') {
      // PRECISION CNC TURN PART
      const turnGroup = new THREE.Group();
      const mainBody = new THREE.CylinderGeometry(0.7, 0.7, 1.8, 48);
      const mainMesh = new THREE.Mesh(mainBody, mat);
      turnGroup.add(mainMesh);

      // Hex Wrench Flats
      const hexGeom = new THREE.CylinderGeometry(0.85, 0.85, 0.45, 6);
      const hexMesh = new THREE.Mesh(hexGeom, mat);
      hexMesh.position.y = isExploded ? 1.2 : 0.65;
      turnGroup.add(hexMesh);

      // Precision Threaded Stem
      const threadGeom = new THREE.CylinderGeometry(0.48, 0.48, 0.75, 36);
      const threadMesh = new THREE.Mesh(threadGeom, mat);
      threadMesh.position.y = isExploded ? -1.3 : -0.95;
      turnGroup.add(threadMesh);

      // Bore Hole
      const bore = new THREE.CylinderGeometry(0.24, 0.24, 2.8, 24);
      const boreMat = new THREE.MeshBasicMaterial({ color: 0x09090b });
      const boreMesh = new THREE.Mesh(bore, boreMat);
      turnGroup.add(boreMesh);

      root.add(turnGroup);

    } else if (partId === 'cnc-component') {
      // PRISMATIC CNC COMPONENT
      const compGroup = new THREE.Group();
      const baseBlock = new THREE.BoxGeometry(1.6, 1.0, 1.2);
      const baseMesh = new THREE.Mesh(baseBlock, mat);
      compGroup.add(baseMesh);

      // Stepped Boss
      const bossGeom = new THREE.CylinderGeometry(0.55, 0.55, 0.6, 36);
      const bossMesh = new THREE.Mesh(bossGeom, mat);
      bossMesh.position.y = isExploded ? 0.9 : 0.65;
      compGroup.add(bossMesh);

      // Bolt Pockets
      for (let i = 0; i < 4; i++) {
        const pocketGeom = new THREE.CylinderGeometry(0.12, 0.12, 1.1, 16);
        const pMat = new THREE.MeshBasicMaterial({ color: 0x09090b });
        const pMesh = new THREE.Mesh(pocketGeom, pMat);
        const x = (i % 2 === 0 ? 1 : -1) * 0.55;
        const z = (i < 2 ? 1 : -1) * 0.4;
        pMesh.position.set(x, 0, z);
        compGroup.add(pMesh);
      }

      root.add(compGroup);

    } else {
      // FLANGE MOUNTING COMPONENT
      const flangeGroup = new THREE.Group();
      const discGeom = new THREE.CylinderGeometry(1.6, 1.6, 0.35, 64);
      const discMesh = new THREE.Mesh(discGeom, mat);
      flangeGroup.add(discMesh);

      // Center Spigot Pilot
      const spigotGeom = new THREE.CylinderGeometry(0.8, 0.8, 0.6, 48);
      const spigotMesh = new THREE.Mesh(spigotGeom, mat);
      spigotMesh.position.y = isExploded ? 0.5 : 0.35;
      flangeGroup.add(spigotMesh);

      // 6-Hole PCD Pattern
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const boltGeom = new THREE.CylinderGeometry(0.14, 0.14, 0.4, 16);
        const bMat = new THREE.MeshBasicMaterial({ color: 0x09090b });
        const bMesh = new THREE.Mesh(boltGeom, bMat);
        bMesh.position.set(Math.cos(a) * 1.22, 0, Math.sin(a) * 1.22);
        flangeGroup.add(bMesh);
      }

      // Center Register Bore
      const centerBore = new THREE.CylinderGeometry(0.48, 0.48, 1.2, 32);
      const cMat = new THREE.MeshBasicMaterial({ color: 0x09090b });
      const cMesh = new THREE.Mesh(centerBore, cMat);
      flangeGroup.add(cMesh);

      root.add(flangeGroup);
    }

    return root;
  }, []);

  // Initialize Three.js Scene, Camera, Lighting & Grid
  useEffect(() => {
    if (!containerRef.current) return;

    const width = containerRef.current.clientWidth || 600;
    const height = containerRef.current.clientHeight || 450;

    // SCENE
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0b0e);
    sceneRef.current = scene;

    // CAMERA
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(3.2, 2.4, 3.2);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // RENDERER
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.localClippingEnabled = true;
    rendererRef.current = renderer;

    containerRef.current.replaceChildren(renderer.domElement);

    // STUDIO LIGHTING SETUP
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    // Key Light (warm metallic highlight)
    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.4);
    keyLight.position.set(5, 7, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    scene.add(keyLight);

    // Rim/Back Light (crisp cool cyan industrial contour)
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 2.0);
    rimLight.position.set(-6, -2, -5);
    scene.add(rimLight);

    // Fill Light
    const fillLight = new THREE.DirectionalLight(0x94a3b8, 1.2);
    fillLight.position.set(-4, 4, 3);
    scene.add(fillLight);

    // FLOOR CIRCULAR CAD GRID
    const gridHelper = new THREE.PolarGridHelper(3.2, 16, 8, 48, 0x3b82f6, 0x1e293b);
    gridHelper.position.y = -1.75;
    scene.add(gridHelper);

    // COMPONENT ROOT GROUP
    const group = new THREE.Group();
    scene.add(group);
    groupRef.current = group;

    // Resize Handler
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
    let lastTime = performance.now();
    let frameCount = 0;

    const animate = () => {
      animFrameId.current = requestAnimationFrame(animate);

      if (groupRef.current) {
        if (isRotating && !isDraggingRef.current) {
          groupRef.current.rotation.y += 0.007;
        } else if (isDraggingRef.current) {
          groupRef.current.rotation.y += rotationVelocity.current.y;
          groupRef.current.rotation.x += rotationVelocity.current.x;
          // dampen
          rotationVelocity.current.x *= 0.92;
          rotationVelocity.current.y *= 0.92;
        }
      }

      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }

      // FPS calculation
      frameCount++;
      const now = performance.now();
      const elapsed = now - lastTime;
      if (elapsed >= 1000) {
        const rawFps = (frameCount * 1000) / elapsed;
        const safeFps = Number.isFinite(rawFps) && rawFps > 0 ? Math.round(rawFps) : 60;
        setRenderStats(prev => ({
          ...prev,
          fps: safeFps
        }));
        frameCount = 0;
        lastTime = now;
      }
    };

    animate();

    return () => {
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
      resizeObserver.disconnect();
      renderer.dispose();
    };
  }, []);

  // Update Geometry when Part, Material, Exploded, or ViewMode changes
  useEffect(() => {
    if (!groupRef.current || !sceneRef.current) return;

    // Clear previous mesh
    while (groupRef.current.children.length > 0) {
      const obj = groupRef.current.children[0];
      groupRef.current.remove(obj);
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
        else obj.material.dispose();
      }
    }

    const isWire = viewMode === 'wireframe';
    const isCut = viewMode === 'cutaway';
    const activeMat = createPbrMaterial(selectedMaterialId, isWire);
    
    const newMeshGroup = buildPartGeometry(selectedPartId, activeMat, exploded, isCut);
    groupRef.current.add(newMeshGroup);

    // Count triangles
    let totalTriangles = 0;
    newMeshGroup.traverse((child) => {
      if (child instanceof THREE.Mesh && child.geometry) {
        const geom = child.geometry;
        if (geom.index && typeof geom.index.count === 'number') {
          totalTriangles += geom.index.count / 3;
        } else if (geom.attributes.position && typeof geom.attributes.position.count === 'number') {
          totalTriangles += geom.attributes.position.count / 3;
        }
      }
    });

    const safeTriangles = Number.isFinite(totalTriangles) && totalTriangles >= 0 ? Math.round(totalTriangles) : 1240;
    setRenderStats(prev => ({ ...prev, triangles: safeTriangles }));

  }, [selectedPartId, selectedMaterialId, viewMode, exploded, createPbrMaterial, buildPartGeometry]);

  // Handle Mouse / Touch Orbit Interaction
  const handlePointerDown = (e: React.PointerEvent) => {
    isDraggingRef.current = true;
    previousMousePosition.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current || !groupRef.current) return;
    const deltaX = e.clientX - previousMousePosition.current.x;
    const deltaY = e.clientY - previousMousePosition.current.y;

    rotationVelocity.current = {
      x: deltaY * 0.005,
      y: deltaX * 0.005,
    };

    groupRef.current.rotation.y += deltaX * 0.008;
    groupRef.current.rotation.x += deltaY * 0.008;

    // Limit X axis rotation to avoid flipping
    groupRef.current.rotation.x = Math.max(-Math.PI / 2.5, Math.min(Math.PI / 2.5, groupRef.current.rotation.x));

    previousMousePosition.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  // Zoom control
  const handleZoom = (delta: number) => {
    if (!cameraRef.current) return;
    zoomLevelRef.current = Math.max(1.8, Math.min(6.5, zoomLevelRef.current + delta));
    const factor = zoomLevelRef.current / 3.5;
    cameraRef.current.position.set(3.2 * factor, 2.4 * factor, 3.2 * factor);
    cameraRef.current.lookAt(0, 0, 0);
  };

  // Capture CAD Screenshot
  const handleTakeSnapshot = () => {
    if (!rendererRef.current) return;
    const dataUrl = rendererRef.current.domElement.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `DesaiEngineering-${currentPart.id}-${currentMaterial.grade}.png`;
    link.href = dataUrl;
    link.click();
    setCopiedSnapshot(true);
    setTimeout(() => setCopiedSnapshot(false), 2500);
  };

  // Toggle Fullscreen
  const toggleFullscreen = () => {
    if (!containerRef.current?.parentElement) return;
    if (!isFullscreen) {
      if (containerRef.current.parentElement.requestFullscreen) {
        containerRef.current.parentElement.requestFullscreen();
      }
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
      setIsFullscreen(false);
    }
  };

  return (
    <div 
      id="3d-manufacturing-viewport"
      className={`relative w-full rounded-none border border-[#222a38] bg-[#0c0f15] overflow-hidden shadow-2xl backdrop-blur-xl ${className} ${
        isFullscreen ? 'fixed inset-0 z-50 rounded-none h-screen' : ''
      }`}
    >
      {/* CAD Blueprint Top Header Bar */}
      <div className="absolute top-0 inset-x-0 z-20 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-2 bg-[#10141d]/95 border-b border-[#1e2533] backdrop-blur-md">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-yellow-500/10 border border-yellow-500/30 text-yellow-500 font-mono-tech text-xs tracking-wider font-bold">
            <span className="w-1.5 h-1.5 bg-yellow-500"></span>
            <span>3D CAD INSPECTION</span>
          </div>
          <div>
            <h3 className="text-xs sm:text-sm font-semibold text-white font-heading tracking-wide flex items-center gap-1.5 uppercase">
              {currentPart.title}
              <span className="text-[11px] text-zinc-400 font-normal font-mono-tech hidden sm:inline">
                [{currentPart.partNumber}]
              </span>
            </h3>
          </div>
        </div>

        {/* View Mode & Inspect Controls */}
        <div className="flex items-center gap-1 bg-[#090c12] p-1 border border-[#1f2634] text-xs font-mono-tech">
          {/* Camera View Presets */}
          <button
            id="camera-preset-front"
            onClick={() => handleCameraPreset('front')}
            className="px-2 py-1 uppercase tracking-wider text-[10px] font-semibold text-zinc-400 hover:text-white hover:bg-[#161c26] transition-colors"
            title="Front Orthographic Angle"
          >
            FRONT
          </button>
          <button
            id="camera-preset-side"
            onClick={() => handleCameraPreset('side')}
            className="px-2 py-1 uppercase tracking-wider text-[10px] font-semibold text-zinc-400 hover:text-white hover:bg-[#161c26] transition-colors"
            title="Side Profile Angle"
          >
            SIDE
          </button>
          <button
            id="camera-preset-top"
            onClick={() => handleCameraPreset('top')}
            className="px-2 py-1 uppercase tracking-wider text-[10px] font-semibold text-zinc-400 hover:text-white hover:bg-[#161c26] transition-colors"
            title="Top Plan View"
          >
            TOP
          </button>
          <button
            id="camera-reset-view"
            onClick={handleResetView}
            className="px-2 py-1 uppercase tracking-wider text-[10px] font-semibold text-yellow-500 hover:bg-yellow-500/10 transition-colors"
            title="Reset to Isometric 3/4 View"
          >
            RESET VIEW
          </button>

          <span className="w-px h-3.5 bg-zinc-700 mx-0.5" />

          {/* Inspect Component Button */}
          <button
            id="inspect-component-btn"
            onClick={() => setIsInspectOpen(!isInspectOpen)}
            className={`px-2.5 py-1 uppercase tracking-wider text-[10px] font-bold transition-all flex items-center gap-1 ${
              isInspectOpen
                ? 'bg-yellow-500 text-black shadow-sm'
                : 'bg-[#18202d] text-yellow-400 hover:bg-[#1f2a3c] border border-yellow-500/40'
            }`}
          >
            <Sparkles className="w-3 h-3" />
            <span>INSPECT COMPONENT</span>
          </button>
        </div>
      </div>

      {/* Main 3D Canvas Container */}
      <div 
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className="w-full h-[400px] sm:h-[480px] lg:h-[540px] cursor-grab active:cursor-grabbing touch-none select-none bg-grid-pattern relative"
      />

      {/* INSPECT COMPONENT Technical Data Overlay */}
      {isInspectOpen && (
        <div className="absolute inset-x-4 top-14 bottom-16 z-30 bg-[#0a0d14]/95 border border-yellow-500/50 p-5 sm:p-6 backdrop-blur-xl overflow-y-auto font-mono-tech shadow-2xl">
          <div className="flex items-center justify-between border-b border-[#222a3a] pb-3 mb-4">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-yellow-500" />
              <h4 className="text-sm sm:text-base font-bold text-white font-heading uppercase tracking-wide">
                TECHNICAL METROLOGY INSPECTION DATA
              </h4>
            </div>
            <button
              onClick={() => setIsInspectOpen(false)}
              className="text-xs text-zinc-400 hover:text-white px-2 py-1 bg-[#141924] border border-[#232c3d]"
            >
              CLOSE [×]
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* COMPONENT */}
            <div className="bg-[#10141d] border border-[#1e2637] p-3.5 space-y-1">
              <div className="text-[10px] text-yellow-500 uppercase tracking-wider font-bold">
                COMPONENT
              </div>
              <div className="text-sm font-bold text-white font-heading uppercase">
                {currentPart.title}
              </div>
              <div className="text-xs text-zinc-400">
                Part Number: <strong className="text-zinc-200">{currentPart.partNumber}</strong>
              </div>
              <p className="text-xs text-zinc-400 pt-1 leading-relaxed">
                {currentPart.description}
              </p>
            </div>

            {/* APPLICATION */}
            <div className="bg-[#10141d] border border-[#1e2637] p-3.5 space-y-1">
              <div className="text-[10px] text-yellow-500 uppercase tracking-wider font-bold">
                APPLICATION
              </div>
              <div className="text-sm font-bold text-white font-heading uppercase">
                {currentPart.vehicleSystem || 'Automotive Powertrain'}
              </div>
              <div className="text-xs text-zinc-400">
                Sector: <strong className="text-zinc-200">{currentPart.clientSector}</strong>
              </div>
              <div className="text-xs text-zinc-400">
                Deployment: Commercial Heavy Vehicles, Transmissions &amp; Drivetrain assemblies.
              </div>
            </div>

            {/* MATERIAL */}
            <div className="bg-[#10141d] border border-[#1e2637] p-3.5 space-y-1">
              <div className="text-[10px] text-yellow-500 uppercase tracking-wider font-bold">
                MATERIAL
              </div>
              <div className="text-sm font-bold text-white font-heading uppercase">
                {currentMaterial.name} ({currentMaterial.grade})
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] text-zinc-300">
                <div>Hardness: <strong className="text-white">{currentMaterial.hardness}</strong></div>
                <div>Tensile: <strong className="text-white">{currentMaterial.tensileStrength}</strong></div>
                <div>Density: <strong className="text-white">{currentMaterial.density} g/cm³</strong></div>
                <div>Category: <strong className="text-white">{currentMaterial.category}</strong></div>
              </div>
            </div>

            {/* PROCESS */}
            <div className="bg-[#10141d] border border-[#1e2637] p-3.5 space-y-1">
              <div className="text-[10px] text-yellow-500 uppercase tracking-wider font-bold">
                PROCESS
              </div>
              <div className="text-sm font-bold text-white font-heading uppercase">
                {currentPart.machiningProcess || 'Slant-Bed CNC Turning & 4-Axis Milling'}
              </div>
              <div className="text-xs text-zinc-300 pt-1 space-y-1">
                <div>Primary Ops: <strong className="text-white">{currentPart.primaryMachining.join(' • ')}</strong></div>
                <div>Surface Finish: <strong className="text-yellow-400">{currentPart.surfaceFinish}</strong></div>
                <div>Tolerance Band: <strong className="text-yellow-400">{currentPart.tolerances}</strong></div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#1e2637] flex items-center justify-between text-[11px] text-zinc-400">
            <span>Metrology Lab: 20°C Thermal Equilibrium • 100% CMM GD&amp;T Pass</span>
            <span className="text-yellow-500 font-semibold">PPAP Level 3 Certified</span>
          </div>
        </div>
      )}

      {/* Caliper Overlays if GD&T active */}
      {viewMode === 'calipers' && (
        <div className="absolute inset-0 pointer-events-none z-10 flex items-center justify-center p-8">
          <div className="absolute top-20 left-6 bg-[#0e1219]/95 border border-emerald-500/50 rounded-none p-3 text-xs font-mono-tech text-emerald-400 shadow-xl backdrop-blur-md animate-fadeIn">
            <div className="text-[9px] uppercase text-zinc-400 tracking-wider">OD Dimension</div>
            <div className="text-sm font-bold text-white">{currentPart.dimensions.outerDiameter}</div>
            <div className="text-[10px] text-emerald-400">Tolerance: {currentPart.tolerances}</div>
          </div>

          <div className="absolute bottom-20 right-6 bg-[#0e1219]/95 border border-[#2d374a] rounded-none p-3 text-xs font-mono-tech text-zinc-200 shadow-xl backdrop-blur-md">
            <div className="text-[9px] uppercase text-zinc-400 tracking-wider">Surface Roughness</div>
            <div className="text-sm font-bold text-white">{currentPart.surfaceFinish}</div>
            <div className="text-[10px] text-zinc-400">CMM Tested: 100% Passed</div>
          </div>

          <div className="absolute bottom-20 left-6 bg-[#0e1219]/95 border border-yellow-500/50 rounded-none p-3 text-xs font-mono-tech text-yellow-400 shadow-xl backdrop-blur-md">
            <div className="text-[9px] uppercase text-zinc-400 tracking-wider">Total Length / Runout</div>
            <div className="text-sm font-bold text-white">{currentPart.dimensions.length}</div>
            <div className="text-[10px] text-yellow-400">Runout &lt; 0.003 mm</div>
          </div>
        </div>
      )}

      {/* Floating Left CAD HUD Info Panel */}
      <div className="absolute left-4 top-16 z-10 hidden sm:flex flex-col gap-2 max-w-[240px] pointer-events-auto font-mono-tech">
        <div className="p-3 rounded-none bg-[#12161f]/90 border border-[#202735] text-xs shadow-lg backdrop-blur-md">
          <div className="text-[9px] uppercase tracking-wider text-zinc-400 flex items-center justify-between">
            <span>Material Alloy</span>
            <span className="text-yellow-400 font-semibold">{currentMaterial.category}</span>
          </div>
          <div className="mt-1 font-semibold text-white font-heading">{currentMaterial.name}</div>
          <div className="text-[11px] text-zinc-300 mt-0.5">{currentMaterial.grade}</div>

          <div className="mt-2.5 pt-2.5 border-t border-[#1e2533] space-y-1 text-[10px]">
            <div className="flex justify-between text-zinc-400">
              <span>Hardness:</span>
              <span className="text-zinc-200">{currentMaterial.hardness.split('(')[0]}</span>
            </div>
            <div className="flex justify-between text-zinc-400">
              <span>Tensile:</span>
              <span className="text-zinc-200">{currentMaterial.tensileStrength}</span>
            </div>
            <div className="flex justify-between text-zinc-400">
              <span>Density:</span>
              <span className="text-zinc-200">{currentMaterial.density} g/cm³</span>
            </div>
          </div>
        </div>

        {/* Live Diagnostics HUD */}
        <div className="px-3 py-1.5 rounded-none bg-[#0d1016]/85 border border-[#1e2533] text-[10px] text-zinc-400 flex items-center justify-between backdrop-blur-sm">
          <span>Triangles: <strong className="text-zinc-200">{Number.isFinite(renderStats.triangles) ? renderStats.triangles.toLocaleString() : '1,240'}</strong></span>
          <span>FPS: <strong className="text-emerald-400">{Number.isFinite(renderStats.fps) ? renderStats.fps : 60}</strong></span>
        </div>
      </div>

      {/* Quick Material Switcher Bar at Bottom */}
      <div className="absolute bottom-3 inset-x-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-auto">
        {/* Material Pills */}
        <div className="flex items-center gap-1 p-1 rounded-none bg-[#12161f]/95 border border-[#202735] backdrop-blur-md overflow-x-auto max-w-full">
          <span className="text-[10px] text-zinc-400 font-mono-tech px-2 uppercase tracking-wider hidden md:inline">Alloy:</span>
          {MATERIALS.map(mat => {
            const isSelected = mat.id === selectedMaterialId;
            return (
              <button
                key={mat.id}
                id={`material-btn-${mat.id}`}
                onClick={() => onSelectMaterial?.(mat.id)}
                className={`flex items-center gap-1.5 px-2 py-1 rounded-none text-xs transition-all whitespace-nowrap font-mono-tech ${
                  isSelected
                    ? 'bg-[#1c2331] text-white font-medium border border-yellow-500 shadow-sm'
                    : 'text-zinc-400 hover:text-white hover:bg-[#161c26]'
                }`}
                title={`${mat.name} (${mat.grade})`}
              >
                <span 
                  className="w-2 h-2 rounded-none border border-white/20 shrink-0" 
                  style={{ backgroundColor: mat.colorHex }} 
                />
                <span className="text-[11px]">{mat.grade.split('/')[0]}</span>
              </button>
            );
          })}
        </div>

        {/* View Controls Toolbar */}
        <div className="flex items-center gap-1.5 p-1 bg-[#10141d]/95 border border-[#202735] backdrop-blur-md text-zinc-300 font-mono-tech text-xs">
          {/* ROTATE */}
          <button
            id="toggle-rotation-btn"
            onClick={() => setIsRotating(!isRotating)}
            title={isRotating ? 'Pause Turntable Rotation' : 'Start Turntable Rotation'}
            className={`px-2 py-1 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider transition-colors ${
              isRotating ? 'bg-yellow-500 text-black' : 'hover:bg-[#1c2331] text-zinc-300'
            }`}
          >
            <RotateCw className="w-3 h-3" />
            <span>ROTATE</span>
          </button>

          {/* ZOOM */}
          <div className="flex items-center gap-0.5 bg-[#080b10] border border-[#1d2534] px-1 py-0.5">
            <span className="text-[9px] uppercase tracking-wider text-zinc-400 px-1 font-bold">ZOOM</span>
            <button
              id="zoom-in-btn"
              onClick={() => handleZoom(-0.5)}
              title="Zoom In"
              className="p-1 hover:bg-[#1c2331] text-zinc-300 hover:text-white transition-colors"
            >
              <ZoomIn className="w-3 h-3" />
            </button>
            <button
              id="zoom-out-btn"
              onClick={() => handleZoom(0.5)}
              title="Zoom Out"
              className="p-1 hover:bg-[#1c2331] text-zinc-300 hover:text-white transition-colors"
            >
              <ZoomOut className="w-3 h-3" />
            </button>
          </div>

          <button
            id="toggle-exploded-btn"
            onClick={() => setExploded(!exploded)}
            title="Explode Assembly Components"
            className={`p-1.5 transition-colors ${
              exploded ? 'bg-yellow-500 text-black' : 'hover:bg-[#1c2331] text-zinc-400'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
          </button>

          <button
            id="snapshot-btn"
            onClick={handleTakeSnapshot}
            title="Download CAD Render Snapshot"
            className="p-1.5 hover:bg-[#1c2331] text-zinc-400 hover:text-white transition-colors relative"
          >
            <Camera className="w-3.5 h-3.5" />
            {copiedSnapshot && (
              <span className="absolute -top-7 right-0 text-[9px] bg-yellow-500 text-black font-bold px-1.5 py-0.5 font-mono-tech whitespace-nowrap">
                Captured
              </span>
            )}
          </button>

          <button
            id="fullscreen-btn"
            onClick={toggleFullscreen}
            title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            className="p-1.5 hover:bg-[#1c2331] text-zinc-400 hover:text-white transition-colors"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>
    </div>
  );
}
