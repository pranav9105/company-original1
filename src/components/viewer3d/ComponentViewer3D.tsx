import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RotateCcw, Pause, Play, ChevronDown, ChevronUp } from 'lucide-react';
import type { ComponentModelKey } from '../../lib/types';
import { MODEL_PRESETS } from '../../data/verifiedCompanyData';

type FinishKey = 'steel' | 'stainless' | 'cast_iron' | 'copper';

const FINISH_CONFIG: Record<
  FinishKey,
  { label: string; color: number; metalness: number; roughness: number; accent: number; swatch: string }
> = {
  steel: {
    label: 'Machined Steel',
    color: 0xbec8d6,
    metalness: 0.9,
    roughness: 0.24,
    accent: 0x3b82f6,
    swatch: '#9aa7b8',
  },
  stainless: {
    label: 'Stainless Steel',
    color: 0xe2e8f0,
    metalness: 0.96,
    roughness: 0.14,
    accent: 0x60a5fa,
    swatch: '#dbe4ef',
  },
  cast_iron: {
    label: 'Cast Iron',
    color: 0x4b5563,
    metalness: 0.72,
    roughness: 0.52,
    accent: 0x94a3b8,
    swatch: '#4b5563',
  },
  copper: {
    label: 'Copper',
    color: 0xc87544,
    metalness: 0.92,
    roughness: 0.24,
    accent: 0xe0a175,
    swatch: '#c87544',
  },
};

function createTurnedTexture(isDark: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = isDark ? '#586170' : '#cfd6e0';
    ctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 2) {
      const shade = isDark
        ? 75 + Math.floor(Math.sin(y * 0.45) * 14 + (Math.random() - 0.5) * 10)
        : 192 + Math.floor(Math.sin(y * 0.55) * 18 + (Math.random() - 0.5) * 10);
      ctx.fillStyle = `rgb(${shade},${shade + 4},${shade + 10})`;
      ctx.fillRect(0, y, 512, 1.5);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 2);
  return tex;
}

function buildComponentGroup(
  modelKey: ComponentModelKey,
  mainMat: THREE.MeshPhysicalMaterial,
  secondaryMat: THREE.MeshStandardMaterial,
  darkMat: THREE.MeshStandardMaterial,
  explodeRef: { parts: Array<{ obj: THREE.Object3D; baseY: number; offsetY: number }> }
): THREE.Group {
  const group = new THREE.Group();
  explodeRef.parts = [];

  const track = (obj: THREE.Object3D, offsetY: number) => {
    explodeRef.parts.push({ obj, baseY: obj.position.y, offsetY });
  };

  if (modelKey === 'gear_blank') {
    const outerProfile = [
      new THREE.Vector2(0.75, -0.45),
      new THREE.Vector2(2.05, -0.45),
      new THREE.Vector2(2.12, -0.35),
      new THREE.Vector2(2.12, 0.35),
      new THREE.Vector2(2.05, 0.45),
      new THREE.Vector2(1.42, 0.45),
      new THREE.Vector2(1.36, 0.16),
      new THREE.Vector2(0.75, 0.16),
      new THREE.Vector2(0.75, -0.45),
    ];
    const rim = new THREE.Mesh(new THREE.LatheGeometry(outerProfile, 72), mainMat);
    rim.castShadow = true;
    rim.receiveShadow = true;
    group.add(rim);

    const hub = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.18, 0.88, 64), secondaryMat);
    hub.position.y = 0.24;
    hub.castShadow = true;
    group.add(hub);
    track(hub, 0.9);

    const boreRing = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.055, 20, 64), darkMat);
    boreRing.rotation.x = Math.PI / 2;
    boreRing.position.y = 0.68;
    group.add(boreRing);
    track(boreRing, 1.15);

    const teethGroup = new THREE.Group();
    const toothGeo = new THREE.BoxGeometry(0.14, 0.68, 0.22);
    const toothCount = 32;
    const teeth = new THREE.InstancedMesh(toothGeo, secondaryMat, toothCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < toothCount; i++) {
      const a = (i / toothCount) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * 2.18, 0, Math.sin(a) * 2.18);
      dummy.rotation.set(0, -a + Math.PI / 2, 0);
      dummy.updateMatrix();
      teeth.setMatrixAt(i, dummy.matrix);
    }
    teeth.computeBoundingSphere();
    teethGroup.add(teeth);
    group.add(teethGroup);
    track(teethGroup, -0.65);

    const boltRing = new THREE.Group();
    const boltGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.56, 24);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const pin = new THREE.Mesh(boltGeo, darkMat);
      pin.position.set(Math.cos(a) * 1.56, 0.06, Math.sin(a) * 1.56);
      boltRing.add(pin);
    }
    group.add(boltRing);
    track(boltRing, 0.55);
  } else if (modelKey === 'damper_piston') {
    const profile = [
      new THREE.Vector2(0.55, -0.78),
      new THREE.Vector2(1.52, -0.78),
      new THREE.Vector2(1.62, -0.68),
      new THREE.Vector2(1.62, -0.35),
      new THREE.Vector2(1.44, -0.35),
      new THREE.Vector2(1.44, -0.18),
      new THREE.Vector2(1.62, -0.18),
      new THREE.Vector2(1.62, 0.22),
      new THREE.Vector2(1.44, 0.22),
      new THREE.Vector2(1.44, 0.39),
      new THREE.Vector2(1.62, 0.39),
      new THREE.Vector2(1.62, 0.7),
      new THREE.Vector2(1.5, 0.8),
      new THREE.Vector2(0.55, 0.8),
      new THREE.Vector2(0.55, -0.78),
    ];
    const body = new THREE.Mesh(new THREE.LatheGeometry(profile, 72), mainMat);
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    const upperSeal = new THREE.Mesh(new THREE.TorusGeometry(1.56, 0.075, 24, 72), darkMat);
    upperSeal.rotation.x = Math.PI / 2;
    upperSeal.position.y = 0.305;
    group.add(upperSeal);
    track(upperSeal, 0.9);

    const lowerSeal = new THREE.Mesh(new THREE.TorusGeometry(1.56, 0.075, 24, 72), darkMat);
    lowerSeal.rotation.x = Math.PI / 2;
    lowerSeal.position.y = -0.265;
    group.add(lowerSeal);
    track(lowerSeal, -0.8);

    const valveCap = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.24, 0.16, 48), secondaryMat);
    valveCap.position.y = 0.88;
    group.add(valveCap);
    track(valveCap, 1.35);

    const portGroup = new THREE.Group();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.66, 18), darkMat);
      hole.position.set(Math.cos(a) * 1.02, 0, Math.sin(a) * 1.02);
      portGroup.add(hole);
    }
    group.add(portGroup);
    track(portGroup, 0.4);
  } else if (modelKey === 'hub_sleeve') {
    const profile = [
      new THREE.Vector2(0.86, -1.15),
      new THREE.Vector2(1.42, -1.15),
      new THREE.Vector2(1.52, -1.04),
      new THREE.Vector2(1.52, -0.45),
      new THREE.Vector2(1.88, -0.35),
      new THREE.Vector2(1.88, 0.35),
      new THREE.Vector2(1.52, 0.45),
      new THREE.Vector2(1.52, 1.04),
      new THREE.Vector2(1.42, 1.15),
      new THREE.Vector2(0.86, 1.15),
      new THREE.Vector2(0.86, -1.15),
    ];
    const body = new THREE.Mesh(new THREE.LatheGeometry(profile, 72), mainMat);
    body.castShadow = true;
    group.add(body);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(1.98, 1.98, 0.38, 64, 1, true), secondaryMat);
    group.add(collar);
    track(collar, 0.75);

    const splineCount = 24;
    const splineGeo = new THREE.BoxGeometry(0.08, 0.62, 0.14);
    const splines = new THREE.InstancedMesh(splineGeo, darkMat, splineCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < splineCount; i++) {
      const a = (i / splineCount) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * 0.88, 0, Math.sin(a) * 0.88);
      dummy.rotation.set(0, -a + Math.PI / 2, 0);
      dummy.updateMatrix();
      splines.setMatrixAt(i, dummy.matrix);
    }
    splines.computeBoundingSphere();
    group.add(splines);
    track(splines, 1.15);

    const retainer = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.06, 18, 64), darkMat);
    retainer.rotation.x = Math.PI / 2;
    retainer.position.y = 1.06;
    group.add(retainer);
    track(retainer, 1.4);
  } else if (modelKey === 'ss_bush') {
    const profile = [
      new THREE.Vector2(0.82, -1.05),
      new THREE.Vector2(1.48, -1.05),
      new THREE.Vector2(1.62, -0.9),
      new THREE.Vector2(1.62, 0.55),
      new THREE.Vector2(1.92, 0.62),
      new THREE.Vector2(1.92, 0.98),
      new THREE.Vector2(1.82, 1.08),
      new THREE.Vector2(0.82, 1.08),
      new THREE.Vector2(0.82, -1.05),
    ];
    const body = new THREE.Mesh(new THREE.LatheGeometry(profile, 72), mainMat);
    body.castShadow = true;
    group.add(body);

    const groove1 = new THREE.Mesh(new THREE.TorusGeometry(1.63, 0.04, 16, 72), darkMat);
    groove1.rotation.x = Math.PI / 2;
    groove1.position.y = 0.05;
    group.add(groove1);
    track(groove1, 0.5);

    const groove2 = new THREE.Mesh(new THREE.TorusGeometry(1.63, 0.04, 16, 72), darkMat);
    groove2.rotation.x = Math.PI / 2;
    groove2.position.y = -0.35;
    group.add(groove2);
    track(groove2, -0.5);

    const flangeRing = new THREE.Mesh(new THREE.CylinderGeometry(1.94, 1.94, 0.14, 64), secondaryMat);
    flangeRing.position.y = 1.12;
    group.add(flangeRing);
    track(flangeRing, 0.9);
  } else if (modelKey === 'flange') {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.25, 0.44, 72), mainMat);
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);

    const pilot = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.24, 0.9, 64), secondaryMat);
    pilot.position.y = 0.58;
    pilot.castShadow = true;
    group.add(pilot);
    track(pilot, 0.85);

    const borePlug = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 1.46, 48), darkMat);
    borePlug.position.y = 0.34;
    group.add(borePlug);
    track(borePlug, 1.2);

    const boltGroup = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.48, 24), secondaryMat);
      boss.position.set(Math.cos(a) * 1.72, 0.04, Math.sin(a) * 1.72);
      const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.52, 20), darkMat);
      hole.position.set(Math.cos(a) * 1.72, 0.04, Math.sin(a) * 1.72);
      boltGroup.add(boss, hole);
    }
    group.add(boltGroup);
    track(boltGroup, -0.6);
  } else {
    // crank_shaft
    const shaftGroup = new THREE.Group();
    const s1 = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 3.8, 48), mainMat);
    s1.rotation.z = Math.PI / 2;
    s1.castShadow = true;
    shaftGroup.add(s1);

    const j1 = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.74, 0.92, 48), secondaryMat);
    j1.rotation.z = Math.PI / 2;
    j1.position.x = -0.78;
    shaftGroup.add(j1);
    track(j1, 0.7);

    const j2 = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.52, 48), mainMat);
    j2.rotation.z = Math.PI / 2;
    j2.position.x = 0.28;
    shaftGroup.add(j2);
    track(j2, 0.45);

    const flangeDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.42, 0.34, 56), secondaryMat);
    flangeDisc.rotation.z = Math.PI / 2;
    flangeDisc.position.x = 1.2;
    shaftGroup.add(flangeDisc);
    track(flangeDisc, 1.0);

    const key = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.14, 0.18), darkMat);
    key.position.set(-1.55, 0.46, 0);
    shaftGroup.add(key);
    track(key, 0.95);

    group.add(shaftGroup);
  }

  return group;
}

interface ComponentViewer3DProps {
  selectedModel: ComponentModelKey;
  onSelectModel: (key: ComponentModelKey) => void;
  compact?: boolean;
}

export default function ComponentViewer3D({
  selectedModel,
  onSelectModel,
  compact = false,
}: ComponentViewer3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [finish, setFinish] = useState<FinishKey>('steel');
  const [autoRotate, setAutoRotate] = useState(true);
  const [exploded, setExploded] = useState(0);
  const [hudExpanded, setHudExpanded] = useState(true);

  const stateRef = useRef({
    modelKey: selectedModel,
    finish: 'steel' as FinishKey,
    autoRotate: true,
    exploded: 0,
    resetTrigger: 0,
  });

  useEffect(() => {
    stateRef.current.modelKey = selectedModel;
  }, [selectedModel]);

  useEffect(() => {
    stateRef.current.finish = finish;
  }, [finish]);

  useEffect(() => {
    stateRef.current.autoRotate = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    stateRef.current.exploded = exploded;
  }, [exploded]);

  const rebuildRef = useRef<(() => void) | null>(null);
  const updateMaterialRef = useRef<(() => void) | null>(null);
  const resetCamRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    rebuildRef.current?.();
  }, [selectedModel]);

  useEffect(() => {
    updateMaterialRef.current?.();
  }, [finish]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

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
        return true;
      }
    })();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x070e1c);
    scene.fog = new THREE.Fog(0x070e1c, 12, 28);

    const width = mount.clientWidth || 640;
    const height = mount.clientHeight || 440;
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(4.8, 3.2, 5.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    // Three-point studio rig
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x0b1221, 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff5e4, 2.2);
    keyLight.position.set(6, 9, 6);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 26;
    const d = 4.5;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x3b82f6, 1.5);
    rimLight.position.set(-6, 4, -5);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xcbd5e1, 0.7);
    fillLight.position.set(-4, -1, 5);
    scene.add(fillLight);

    // Subtle circular precision inspection stage + grid
    const floorTex = createTurnedTexture(true);
    const basePlate = new THREE.Mesh(
      new THREE.CylinderGeometry(3.8, 4.0, 0.12, 72),
      new THREE.MeshStandardMaterial({
        color: 0x0f182a,
        metalness: 0.5,
        roughness: 0.65,
      })
    );
    basePlate.position.y = -1.48;
    basePlate.receiveShadow = true;
    scene.add(basePlate);

    const stageRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.35, 0.022, 12, 96),
      new THREE.MeshStandardMaterial({
        color: 0x3b82f6,
        emissive: 0x1d4ed8,
        emissiveIntensity: 0.8,
        roughness: 0.3,
        metalness: 0.6,
      })
    );
    stageRing.rotation.x = Math.PI / 2;
    stageRing.position.y = -1.41;
    scene.add(stageRing);

    const grid = new THREE.GridHelper(18, 28, 0x1e3a5f, 0x111c32);
    grid.position.y = -1.55;
    scene.add(grid);

    const turnedTex = createTurnedTexture(false);
    turnedTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const mainMat = new THREE.MeshPhysicalMaterial({
      color: FINISH_CONFIG.steel.color,
      metalness: FINISH_CONFIG.steel.metalness,
      roughness: FINISH_CONFIG.steel.roughness,
      bumpMap: turnedTex,
      bumpScale: 0.015,
      clearcoat: 0.2,
      clearcoatRoughness: 0.35,
    });

    const secondaryMat = new THREE.MeshStandardMaterial({
      color: 0x8ea0b8,
      metalness: 0.85,
      roughness: 0.38,
    });

    const darkMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.6,
      roughness: 0.68,
    });

    const explodeRef: { parts: Array<{ obj: THREE.Object3D; baseY: number; offsetY: number }> } = {
      parts: [],
    };
    const holder = new THREE.Group();
    scene.add(holder);

    const rebuild = () => {
      while (holder.children.length > 0) {
        const child = holder.children.pop()!;
        child.traverse((n) => {
          if (n instanceof THREE.Mesh || n instanceof THREE.InstancedMesh) {
            n.geometry.dispose();
          }
        });
      }
      const next = buildComponentGroup(stateRef.current.modelKey, mainMat, secondaryMat, darkMat, explodeRef);
      holder.add(next);
    };

    const updateMaterial = () => {
      const cfg = FINISH_CONFIG[stateRef.current.finish];
      mainMat.color.setHex(cfg.color);
      mainMat.metalness = cfg.metalness;
      mainMat.roughness = cfg.roughness;
      secondaryMat.color.setHex(cfg.color).offsetHSL(0, 0, -0.14);
      secondaryMat.roughness = Math.min(0.85, cfg.roughness + 0.22);
    };

    rebuild();
    rebuildRef.current = rebuild;
    updateMaterialRef.current = updateMaterial;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 3.2;
    controls.maxDistance = 12;
    controls.maxPolarAngle = Math.PI / 1.95;
    controls.autoRotate = !isSoftwareGl;
    controls.autoRotateSpeed = 1.4;
    controls.target.set(0, 0.05, 0);

    const targetCamPos = new THREE.Vector3(4.8, 3.2, 5.2);
    let resettingCam = false;
    resetCamRef.current = () => {
      resettingCam = true;
    };
    controls.addEventListener('start', () => {
      resettingCam = false;
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let currentExplode = 0;
    let frameId = 0;
    let lastTime = performance.now();
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 10);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 10);
    }

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      controls.autoRotate = !isSoftwareGl && stateRef.current.autoRotate;
      currentExplode = THREE.MathUtils.damp(currentExplode, stateRef.current.exploded, 7, dt);
      for (const p of explodeRef.parts) {
        p.obj.position.y = p.baseY + p.offsetY * currentExplode;
      }

      if (resettingCam) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamPos.x, 6, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamPos.y, 6, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamPos.z, 6, dt);
        controls.target.set(0, 0.05, 0);
        if (camera.position.distanceTo(targetCamPos) < 0.05) resettingCam = false;
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };
    tick();

    const ro = new ResizeObserver(() => {
      if (!mount || disposed) return;
      const w = mount.clientWidth || 640;
      const h = mount.clientHeight || 440;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(mount);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      controls.dispose();
      envTex.dispose();
      turnedTex.dispose();
      floorTex.dispose();
      mainMat.dispose();
      secondaryMat.dispose();
      darkMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  const activePreset = MODEL_PRESETS.find((m) => m.key === selectedModel) || MODEL_PRESETS[0];

  return (
    <div
      className={`relative w-full overflow-hidden bg-[#070e1c] border border-slate-800/90 ${
        compact ? 'h-[430px] sm:h-[490px]' : 'h-[520px] sm:h-[600px]'
      }`}
    >
      {/* Isolated WebGL canvas container */}
      <div ref={mountRef} className="absolute inset-0 cursor-grab active:cursor-grabbing" />

      {/* Minimal top-left specification header (solid rgba, zero backdrop-blur) */}
      <div className="pointer-events-none absolute top-4 left-4 sm:top-5 sm:left-5 bg-[#070e1c]/88 border border-slate-700/70 px-4 py-2.5 max-w-[82vw]">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-blue-400">
          Interactive 360° Model · Illustrative Geometry
        </p>
        <p className="font-display text-sm sm:text-base font-bold text-white mt-0.5">
          {activePreset.label}
        </p>
        <p className="text-[11px] text-slate-400 mt-0.5">
          {activePreset.process} · {activePreset.materialNote}
        </p>
      </div>

      {/* Collapsible bottom dock (zero viewport side occlusion) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[min(940px,94%)] flex flex-col items-center">
        <button
          onClick={() => setHudExpanded((v) => !v)}
          className="inline-flex items-center gap-1.5 bg-[#0b1221]/95 border border-b-0 border-slate-700/80 px-3 py-1 text-[11px] font-medium text-slate-300 hover:text-white cursor-pointer"
        >
          {hudExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          {hudExpanded ? 'Hide Controls' : 'Show Controls'}
        </button>

        {hudExpanded && (
          <div className="w-full bg-[#0b1221]/95 border border-slate-700/80 px-3.5 py-3 flex flex-col gap-3">
            {/* Component row */}
            <div className="flex flex-wrap items-center gap-1.5">
              {MODEL_PRESETS.map((preset) => (
                <button
                  key={preset.key}
                  onClick={() => onSelectModel(preset.key)}
                  className={`px-2.5 py-1.5 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    selectedModel === preset.key
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {/* Finish + Explode + Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-slate-400 mr-1">Finish:</span>
                {(Object.keys(FINISH_CONFIG) as FinishKey[]).map((key) => {
                  const f = FINISH_CONFIG[key];
                  return (
                    <button
                      key={key}
                      onClick={() => setFinish(key)}
                      title={f.label}
                      className={`inline-flex items-center gap-1.5 px-2 py-1 text-[11px] border transition-colors cursor-pointer ${
                        finish === key
                          ? 'border-blue-500 text-white bg-blue-600/15'
                          : 'border-slate-700 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 inline-block border border-white/25"
                        style={{ backgroundColor: f.swatch }}
                      />
                      <span className="hidden sm:inline">{f.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 text-[11px] text-slate-300">
                  <span>Assembly Split</span>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={exploded}
                    onChange={(e) => setExploded(Number(e.target.value))}
                    className="w-20 accent-blue-500 cursor-pointer"
                  />
                </label>
                <button
                  onClick={() => setAutoRotate((v) => !v)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                >
                  {autoRotate ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                  {autoRotate ? 'Pause' : 'Spin'}
                </button>
                <button
                  onClick={() => resetCamRef.current?.()}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                  aria-label="Reset camera view"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
