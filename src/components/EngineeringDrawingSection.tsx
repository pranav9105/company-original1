import { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { 
  Ruler, 
  Layers, 
  Play, 
  Pause, 
  RotateCw, 
  ShieldCheck, 
  CheckCircle2, 
  FileText,
  ChevronRight,
  Sparkles
} from 'lucide-react';

type TransformationStage = '2d-drawing' | 'cad-wireframe' | '3d-solid' | 'machined-component';

interface StageMeta {
  id: TransformationStage;
  stepNum: string;
  name: string;
  subtitle: string;
  description: string;
  annotations: { label: string; value: string }[];
}

const TRANSFORMATION_STAGES: StageMeta[] = [
  {
    id: '2d-drawing',
    stepNum: '01',
    name: '2D ENGINEERING DRAWING',
    subtitle: 'Geometric Dimensioning & Tolerancing (GD&T Blueprint)',
    description: 'The foundation of manufacturing precision. OEM 2D CAD blueprint detailing strict dimensional limits, centerlines, section A-A view hatching, datum references [A], [B], [C], and sub-micron runout tolerances.',
    annotations: [
      { label: 'Outer Diameter', value: 'Ø 120.00 ± 0.005 mm' },
      { label: 'Central Bore', value: 'Ø 32.00 mm H7 (+0.015 / 0)' },
      { label: 'Face Width', value: '45.00 ± 0.010 mm' },
      { label: 'Total Runout', value: '↗ 0.003 mm Datum A-B' }
    ]
  },
  {
    id: 'cad-wireframe',
    stepNum: '02',
    name: 'CAD WIREFRAME',
    subtitle: 'Parametric Mathematical Mesh & Coordinate Axes',
    description: 'The 2D drawing is converted into a 3D boundary representation (B-Rep). Coordinate axes (X, Y, Z) and polygon triangulation define the mathematical toolpath trajectories for CNC multi-axis machining.',
    annotations: [
      { label: 'Tessellation', value: '3,840 Triangular Facets' },
      { label: 'Interpolation', value: '5-Axis Simultaneous NURBS' },
      { label: 'Coordinate System', value: 'Cartesian WCS Datum [A]' },
      { label: 'Tolerance Band', value: '0.001 mm CAD Kernel' }
    ]
  },
  {
    id: '3d-solid',
    stepNum: '03',
    name: '3D SOLID MODEL',
    subtitle: 'Parasolid Volumetric Solid & Toolpath Clearance',
    description: 'True volumetric solid geometry. Verifies internal pocket clearances, wall thickness distribution, mass moment of inertia, and dynamic tool clearance prior to spindle engagement.',
    annotations: [
      { label: 'Volume', value: '428.6 cm³' },
      { label: 'Calculated Mass', value: '3.38 kg (20MnCr5)' },
      { label: 'Center of Gravity', value: 'Z: +0.00 mm (Balanced)' },
      { label: 'CAM Verification', value: 'Zero Collision Toolpath' }
    ]
  },
  {
    id: 'machined-component',
    stepNum: '04',
    name: 'REALISTIC MACHINED COMPONENT',
    subtitle: 'CNC Turned, Induction Hardened & Cylindrically Ground',
    description: 'The physical component manufactured on our slant-bed CNC lathes and 4-axis VMCs. Features authentic brushed lathe feed-marks, case-hardened 58–62 HRC surface luster, and mirror-ground bearing journals.',
    annotations: [
      { label: 'Material', value: 'Case-Hardened 20MnCr5' },
      { label: 'Hardness Depth', value: '58 – 62 HRC (0.8–1.2 mm)' },
      { label: 'Surface Finish', value: 'Ra 0.4 µm (Seats Ra 0.2 µm)' },
      { label: 'Final Audit', value: '100% CMM GD&T Pass' }
    ]
  }
];

export default function EngineeringDrawingSection() {
  const [activeStage, setActiveStage] = useState<TransformationStage>('2d-drawing');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const playTimerRef = useRef<number | null>(null);

  // 3D Canvas Refs
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const meshGroupRef = useRef<THREE.Group | null>(null);
  const animFrameIdRef = useRef<number | null>(null);

  // Auto-play loop through the 4 stages
  useEffect(() => {
    if (!isPlaying) {
      if (playTimerRef.current) clearInterval(playTimerRef.current);
      return;
    }

    playTimerRef.current = window.setInterval(() => {
      setActiveStage((prev) => {
        if (prev === '2d-drawing') return 'cad-wireframe';
        if (prev === 'cad-wireframe') return '3d-solid';
        if (prev === '3d-solid') return 'machined-component';
        return '2d-drawing';
      });
    }, 4000);

    return () => {
      if (playTimerRef.current) clearInterval(playTimerRef.current);
    };
  }, [isPlaying]);

  // Three.js Scene Setup
  useEffect(() => {
    if (!canvasContainerRef.current) return;

    const container = canvasContainerRef.current;
    const width = container.clientWidth || 560;
    const height = container.clientHeight || 480;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(3.6, 2.5, 3.8);
    camera.lookAt(0, 0.1, 0);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    rendererRef.current = renderer;

    container.replaceChildren(renderer.domElement);

    // Studio Lights
    const keyLight = new THREE.DirectionalLight(0xfffaed, 3.0);
    keyLight.position.set(5, 7, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 2.6);
    rimLight.position.set(-4, -2, -5);
    scene.add(rimLight);

    const ambientLight = new THREE.AmbientLight(0x222a38, 1.2);
    scene.add(ambientLight);

    // Subtle Ground Grid
    const grid = new THREE.PolarGridHelper(3.5, 12, 5, 36, 0x334155, 0x1e293b);
    grid.position.y = -1.6;
    scene.add(grid);

    // Component Group
    const group = new THREE.Group();
    scene.add(group);
    meshGroupRef.current = group;

    // Animation Loop
    const animate = () => {
      animFrameIdRef.current = requestAnimationFrame(animate);
      if (meshGroupRef.current) {
        meshGroupRef.current.rotation.y += 0.007;
      }
      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
    };
    animate();

    const handleResize = () => {
      if (!container || !rendererRef.current || !cameraRef.current) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    return () => {
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
      resizeObserver.disconnect();
      renderer.dispose();
    };
  }, []);

  // Update 3D Geometry representation whenever activeStage changes
  useEffect(() => {
    if (!meshGroupRef.current) return;
    const group = meshGroupRef.current;

    // Clear previous children
    while (group.children.length > 0) {
      const obj = group.children[0];
      group.remove(obj);
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
      }
    }

    if (activeStage === '2d-drawing') {
      // Stage 1 is handled primarily by the SVG blueprint overlay
      return;
    }

    // Build Gear Component
    // Geometry dimensions matching real data: OD Ø 120mm (scale 2.0), Bore Ø 32mm (scale 0.5), Face 45mm (scale 0.75)
    const rimGeom = new THREE.CylinderGeometry(1.9, 1.9, 0.75, 48);
    const teethCount = 28;
    const toothGeom = new THREE.BoxGeometry(0.18, 0.74, 0.38);

    if (activeStage === 'cad-wireframe') {
      // STAGE 2: CAD WIREFRAME (Cyan / Electric Blue lines with visible vertices)
      const wireMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        wireframe: true,
      });

      const rimMesh = new THREE.Mesh(rimGeom, wireMat);
      group.add(rimMesh);

      for (let i = 0; i < teethCount; i++) {
        const a = (i / teethCount) * Math.PI * 2;
        const tooth = new THREE.Mesh(toothGeom, wireMat);
        tooth.position.set(Math.cos(a) * 2.0, 0, Math.sin(a) * 2.0);
        tooth.rotation.y = -a;
        group.add(tooth);
      }

      // Center Bore Wireframe
      const boreGeom = new THREE.CylinderGeometry(0.52, 0.52, 0.8, 24);
      const boreMesh = new THREE.Mesh(boreGeom, wireMat);
      group.add(boreMesh);

      // Coordinate axes
      const axes = new THREE.AxesHelper(1.8);
      group.add(axes);

    } else if (activeStage === '3d-solid') {
      // STAGE 3: 3D SOLID MODEL (Neutral shaded CAD Solid Model with specular sheen)
      const cadSolidMat = new THREE.MeshStandardMaterial({
        color: 0x475569,
        metalness: 0.4,
        roughness: 0.5,
        flatShading: true,
      });

      const rimMesh = new THREE.Mesh(rimGeom, cadSolidMat);
      group.add(rimMesh);

      for (let i = 0; i < teethCount; i++) {
        const a = (i / teethCount) * Math.PI * 2;
        const tooth = new THREE.Mesh(toothGeom, cadSolidMat);
        tooth.position.set(Math.cos(a) * 2.0, 0, Math.sin(a) * 2.0);
        tooth.rotation.y = -a;
        group.add(tooth);
      }

      const hubGeom = new THREE.CylinderGeometry(0.9, 0.9, 0.9, 32);
      const hubMesh = new THREE.Mesh(hubGeom, cadSolidMat);
      group.add(hubMesh);

    } else if (activeStage === 'machined-component') {
      // STAGE 4: REALISTIC MACHINED ALLOY STEEL (PBR, specular reflections, chamfer glint)
      const machinedSteelMat = new THREE.MeshStandardMaterial({
        color: 0xd1d5db,
        metalness: 0.96,
        roughness: 0.22,
      });

      const groundSteelMat = new THREE.MeshStandardMaterial({
        color: 0xa1a1aa,
        metalness: 0.92,
        roughness: 0.15,
      });

      const polishedLipMat = new THREE.MeshStandardMaterial({
        color: 0xf3f4f6,
        metalness: 0.98,
        roughness: 0.1,
      });

      const rimMesh = new THREE.Mesh(rimGeom, machinedSteelMat);
      group.add(rimMesh);

      for (let i = 0; i < teethCount; i++) {
        const a = (i / teethCount) * Math.PI * 2;
        const tooth = new THREE.Mesh(toothGeom, machinedSteelMat);
        tooth.position.set(Math.cos(a) * 2.0, 0, Math.sin(a) * 2.0);
        tooth.rotation.y = -a;
        group.add(tooth);
      }

      // Polished Chamfer Top & Bottom
      const chamferTop = new THREE.Mesh(
        new THREE.TorusGeometry(1.88, 0.03, 16, 48),
        polishedLipMat
      );
      chamferTop.rotation.x = Math.PI / 2;
      chamferTop.position.y = 0.375;
      group.add(chamferTop);

      const chamferBot = chamferTop.clone();
      chamferBot.position.y = -0.375;
      group.add(chamferBot);

      // Central Hub Boss
      const hubGeom = new THREE.CylinderGeometry(0.85, 0.85, 0.95, 36);
      const hubMesh = new THREE.Mesh(hubGeom, groundSteelMat);
      group.add(hubMesh);

      // Internal Broached Spline Bore
      const centerBore = new THREE.CylinderGeometry(0.5, 0.5, 1.0, 24);
      const boreMat = new THREE.MeshBasicMaterial({ color: 0x07090e });
      const bore = new THREE.Mesh(centerBore, boreMat);
      group.add(bore);
    }
  }, [activeStage]);

  const currentStageMeta = TRANSFORMATION_STAGES.find(s => s.id === activeStage) || TRANSFORMATION_STAGES[0];

  return (
    <section id="engineering-drawing" className="py-20 px-4 bg-[#0a0d13] border-t border-[#1a212c] relative select-none">
      <div className="max-w-7xl mx-auto">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono-tech text-yellow-500 font-semibold uppercase tracking-wider mb-2">
              <Ruler className="w-3.5 h-3.5" />
              <span>CAD to CNC Manufacturing Precision</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white font-heading uppercase tracking-tight">
              FROM DRAWING TO PRECISION.
            </h2>
            <p className="text-sm text-zinc-400 mt-2 max-w-2xl font-normal leading-relaxed">
              Every micron on the blueprint directly governs the toolpaths of our multi-axis CNC turning and milling lines. Follow the four-stage transformation from 2D engineering drawing to finished serial production component.
            </p>
          </div>

          {/* Auto-Play Controller */}
          <div className="flex items-center gap-3 font-mono-tech text-xs">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="flex items-center gap-2 px-4 py-2 bg-[#121620] hover:bg-[#18202d] text-zinc-200 border border-[#222a38] uppercase tracking-wider transition-colors"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5 text-yellow-500" />
                  <span>Pause Pipeline</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-yellow-500" />
                  <span>Auto-Play Pipeline</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* 1. Stage Selector Navigation Tabs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 mb-6 font-mono-tech text-xs">
          {TRANSFORMATION_STAGES.map((st) => {
            const isSelected = st.id === activeStage;
            return (
              <button
                key={st.id}
                id={`drawing-step-${st.id}`}
                onClick={() => {
                  setActiveStage(st.id);
                  setIsPlaying(false);
                }}
                className={`p-3 text-left transition-all border relative flex flex-col justify-between ${
                  isSelected
                    ? 'bg-[#18202d] border-yellow-500 shadow-md shadow-yellow-950/20'
                    : 'bg-[#0f131a] border-[#1f2735] text-zinc-400 hover:border-zinc-600 hover:text-zinc-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-bold tracking-wider uppercase ${
                    isSelected ? 'text-yellow-400' : 'text-zinc-500'
                  }`}>
                    STAGE {st.stepNum}
                  </span>
                  {isSelected && <span className="w-2 h-2 bg-yellow-400" />}
                </div>

                <div className={`text-xs sm:text-sm font-heading font-bold uppercase tracking-tight mt-1 ${
                  isSelected ? 'text-white' : 'text-zinc-300'
                }`}>
                  {st.name}
                </div>

                {isSelected && (
                  <div className="absolute bottom-0 inset-x-0 h-[2px] bg-yellow-500" />
                )}
              </button>
            );
          })}
        </div>

        {/* 2. Interactive Transformation Display */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-[#0f131a] border border-[#202735] p-6 lg:p-8">
          
          {/* Left Column: Visual Stage Display (SVG Blueprint OR 3D WebGL Canvas) */}
          <div className="lg:col-span-7 relative min-h-[420px] sm:min-h-[480px] bg-[#07090e] border border-[#1b2230] overflow-hidden flex items-center justify-center">
            
            {/* Background Blueprint Grid Pattern */}
            <svg 
              className="absolute inset-0 w-full h-full opacity-15 pointer-events-none" 
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <pattern id="cad-grid-bg" width="30" height="30" patternUnits="userSpaceOnUse">
                  <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#64748b" strokeWidth="0.5" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#cad-grid-bg)" />
            </svg>

            {/* STAGE 1: Full 2D Technical Engineering Blueprint (SVG) */}
            {activeStage === '2d-drawing' ? (
              <div className="relative w-full h-full p-4 sm:p-6 flex flex-col justify-between font-mono-tech z-10">
                {/* Blueprint Header */}
                <div className="flex items-center justify-between text-[10px] text-zinc-400 border-b border-[#1b2332] pb-2 uppercase tracking-wider">
                  <span>DWG: DE-AUT-2024-GB</span>
                  <span>PART: DRIVE GEAR BLANK</span>
                  <span>MATERIAL: 20MnCr5</span>
                  <span>THIRD ANGLE PROJECTION</span>
                </div>

                {/* SVG Engineering Drawing with Exact Dimensions, Centerlines, Section Hatching */}
                <div className="my-auto py-2 flex items-center justify-center">
                  <svg viewBox="0 0 520 280" className="w-full max-w-lg stroke-yellow-500 fill-none">
                    {/* Dimension Lines (Outer Diameter Ø 120.00) */}
                    <line x1="80" y1="35" x2="440" y2="35" stroke="#94a3b8" strokeWidth="1" />
                    <line x1="80" y1="28" x2="80" y2="70" stroke="#64748b" strokeWidth="1" />
                    <line x1="440" y1="28" x2="440" y2="70" stroke="#64748b" strokeWidth="1" />
                    <polygon points="80,35 90,32 90,38" fill="#94a3b8" />
                    <polygon points="440,35 430,32 430,38" fill="#94a3b8" />
                    <text x="220" y="28" fill="#eab308" fontSize="11" fontFamily="monospace" fontWeight="bold">
                      Ø 120.00 ± 0.005
                    </text>

                    {/* Face Width Dimension 45.00 */}
                    <line x1="465" y1="65" x2="465" y2="215" stroke="#94a3b8" strokeWidth="1" />
                    <line x1="435" y1="65" x2="475" y2="65" stroke="#64748b" strokeWidth="1" />
                    <line x1="435" y1="215" x2="475" y2="215" stroke="#64748b" strokeWidth="1" />
                    <polygon points="465,65 462,75 468,75" fill="#94a3b8" />
                    <polygon points="465,215 462,205 468,205" fill="#94a3b8" />
                    <text x="475" y="145" fill="#f1f5f9" fontSize="11" fontFamily="monospace">
                      45.00 ± 0.010
                    </text>

                    {/* Outer Contour of the Gear Blank */}
                    <rect x="80" y="65" width="360" height="150" stroke="#f1f5f9" strokeWidth="2" />
                    
                    {/* Stepped Web Indent */}
                    <rect x="130" y="85" width="260" height="110" stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="4 2" />

                    {/* Central Bore with Bore Dimensions (Ø 32.00 H7) */}
                    <rect x="215" y="65" width="90" height="150" stroke="#38bdf8" strokeWidth="1.5" />
                    <text x="225" y="145" fill="#38bdf8" fontSize="10" fontFamily="monospace">
                      Ø 32.00 H7
                    </text>

                    {/* Centerlines (Long-dash-dot) */}
                    <line x1="40" y1="140" x2="480" y2="140" stroke="#eab308" strokeWidth="0.8" strokeDasharray="14 4 2 4" />
                    <line x1="260" y1="45" x2="260" y2="235" stroke="#eab308" strokeWidth="0.8" strokeDasharray="14 4 2 4" />

                    {/* Cross-Hatch Section A-A Lines */}
                    <line x1="85" y1="75" x2="125" y2="115" stroke="#475569" strokeWidth="0.8" />
                    <line x1="95" y1="75" x2="125" y2="105" stroke="#475569" strokeWidth="0.8" />
                    <line x1="105" y1="75" x2="125" y2="95" stroke="#475569" strokeWidth="0.8" />
                    <line x1="395" y1="75" x2="435" y2="115" stroke="#475569" strokeWidth="0.8" />
                    <line x1="405" y1="75" x2="435" y2="105" stroke="#475569" strokeWidth="0.8" />
                    <line x1="415" y1="75" x2="435" y2="95" stroke="#475569" strokeWidth="0.8" />

                    {/* Datum Box [A] */}
                    <rect x="70" y="130" width="18" height="18" stroke="#eab308" fill="#0f172a" strokeWidth="1.2" />
                    <text x="74" y="144" fill="#eab308" fontSize="11" fontFamily="monospace" fontWeight="bold">A</text>
                  </svg>
                </div>

                {/* Blueprint Title Block */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-[#1b2332] text-[10px] text-zinc-400 uppercase tracking-wider">
                  <div>TOL: <span className="text-white font-semibold">ISO 2768-mK</span></div>
                  <div>SURFACE: <span className="text-yellow-400 font-semibold">Ra 0.4 µm</span></div>
                  <div>HEAT TREAT: <span className="text-white font-semibold">58–62 HRC</span></div>
                  <div>CAD REV: <span className="text-emerald-400 font-semibold">APPROVED 04</span></div>
                </div>
              </div>
            ) : null}

            {/* STAGES 2, 3, 4: Live 3D WebGL Canvas (Wireframe, Solid, Machined Component) */}
            <div 
              ref={canvasContainerRef}
              className={`w-full h-full absolute inset-0 ${activeStage === '2d-drawing' ? 'hidden' : 'block'}`}
            />

            {/* 3D Stage Overlay Indicator */}
            {activeStage !== '2d-drawing' && (
              <div className="absolute top-4 left-4 z-20 bg-[#090c12]/90 border border-[#232c3d] px-3 py-1.5 backdrop-blur-sm font-mono-tech text-[10px] text-yellow-400 uppercase tracking-wider">
                {currentStageMeta.name} • 3D ROTATION ACTIVE
              </div>
            )}
          </div>

          {/* Right Column: Stage Description & Engineering Annotations (5 cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
            
            <div className="space-y-3">
              <div className="flex items-center gap-2 font-mono-tech text-xs">
                <span className="w-2 h-2 bg-yellow-500" />
                <span className="text-yellow-500 font-bold uppercase tracking-wider">
                  STAGE {currentStageMeta.stepNum} OF 04
                </span>
              </div>

              <h3 className="text-2xl font-extrabold text-white font-heading uppercase tracking-tight">
                {currentStageMeta.name}
              </h3>

              <p className="text-xs sm:text-sm font-mono-tech text-yellow-400 font-medium">
                {currentStageMeta.subtitle}
              </p>

              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed font-normal pt-1">
                {currentStageMeta.description}
              </p>
            </div>

            {/* Dimensional & Engineering Parameters Matrix */}
            <div className="bg-[#121621] border border-[#1e2736] p-4 space-y-3 font-mono-tech">
              <div className="text-xs font-semibold text-zinc-200 uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-[#1c2432]">
                <ShieldCheck className="w-3.5 h-3.5 text-yellow-500" />
                <span>Verified Engineering Tolerances</span>
              </div>

              <div className="space-y-2 text-xs">
                {currentStageMeta.annotations.map((ann, aIdx) => (
                  <div key={aIdx} className="flex items-center justify-between p-2 bg-[#090c12] border border-[#19212c]">
                    <span className="text-[11px] text-zinc-400 uppercase tracking-wider">
                      {ann.label}:
                    </span>
                    <span className="text-xs font-bold text-white font-mono-tech">
                      {ann.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Stepper Progression Navigation */}
            <div className="pt-2 flex items-center justify-between border-t border-[#1a212d] font-mono-tech text-xs">
              <button
                onClick={() => {
                  setIsPlaying(false);
                  setActiveStage((prev) => {
                    if (prev === 'machined-component') return '3d-solid';
                    if (prev === '3d-solid') return 'cad-wireframe';
                    return '2d-drawing';
                  });
                }}
                disabled={activeStage === '2d-drawing'}
                className="px-4 py-2 bg-[#121620] disabled:opacity-40 disabled:hover:bg-[#121620] hover:bg-[#18202c] text-zinc-300 border border-[#222a38] uppercase tracking-wider transition-colors"
              >
                &larr; Prev Stage
              </button>

              <button
                onClick={() => {
                  setIsPlaying(false);
                  setActiveStage((prev) => {
                    if (prev === '2d-drawing') return 'cad-wireframe';
                    if (prev === 'cad-wireframe') return '3d-solid';
                    return 'machined-component';
                  });
                }}
                disabled={activeStage === 'machined-component'}
                className="px-5 py-2 bg-yellow-500 disabled:opacity-40 disabled:hover:bg-yellow-500 hover:bg-yellow-400 text-black font-bold uppercase tracking-wider transition-colors border border-yellow-400 flex items-center gap-1.5"
              >
                <span>Next Stage</span>
                <ChevronRight className="w-4 h-4 text-black" />
              </button>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
