"use client";

import React, { Component, Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  OrbitControls,
  useGLTF,
} from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { SUBSYSTEM_SPECS, type SubsystemSpec } from "@/data/workshop";

interface Car3DModelProps {
  explodeProgress: number;
  xrayMode: boolean;
  isDark: boolean;
  selectedSubsystem: SubsystemSpec | null;
  reducedMotion: boolean;
  hotspotElementsRef: React.MutableRefObject<Record<string, HTMLButtonElement | null>>;
  onModelLoaded: () => void;
}

const DEFAULT_CAM_POS = new THREE.Vector3(3.75, 1.45, 3.75);
const DEFAULT_TARGET = new THREE.Vector3(0, 0.48, 0);

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function segmentProgress(progress: number, start: number, end: number) {
  return clamp01((progress - start) / (end - start));
}

class GLBErrorBoundary extends Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

interface ExplodableNodeEntry {
  node: THREE.Object3D;
  origPos: THREE.Vector3;
  explodeVec: THREE.Vector3;
  stage: 1 | 2 | 3;
}

interface ShellMeshEntry {
  mesh: THREE.Mesh;
  origMaterial: THREE.Material | THREE.Material[];
}

// ============================================================================
// 1. Real Ford Focus Sedan GLB Loader (/models/ford_focus_sedan.glb)
// ============================================================================

function FordFocusGLB({
  explodeProgress,
  xrayMode,
  reducedMotion,
  onLoaded,
}: {
  explodeProgress: number;
  xrayMode: boolean;
  reducedMotion: boolean;
  onLoaded: () => void;
}) {
  const { scene } = useGLTF("/models/ford_focus_sedan.glb");

  useEffect(() => {
    onLoaded();
  }, [onLoaded]);

  const xrayMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#F97316",
        wireframe: true,
        transparent: true,
        opacity: 0.2,
        depthWrite: false,
      }),
    []
  );

  const { clonedScene, explodeEntries, shellMeshes } = useMemo(() => {
    const clone = scene.clone(true);

    clone.traverse((obj) => {
      if (obj.name === "Plane" || obj.name.startsWith("Plane_")) {
        obj.visible = false;
      }
    });

    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scale = 4.3 / maxDim;
    clone.scale.setScalar(scale);

    clone.updateMatrixWorld(true);
    const scaledBox = new THREE.Box3().setFromObject(clone);
    const scaledCenter = new THREE.Vector3();
    scaledBox.getCenter(scaledCenter);

    clone.position.x -= scaledCenter.x;
    clone.position.z -= scaledCenter.z;
    clone.position.y -= scaledBox.min.y;
    clone.updateMatrixWorld(true);

    const entries: ExplodableNodeEntry[] = [];
    const shells: ShellMeshEntry[] = [];

    clone.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;

        const origMat = Array.isArray(obj.material)
          ? obj.material.map((m) => m.clone())
          : obj.material.clone();
        obj.material = origMat;

        const mats = Array.isArray(origMat) ? origMat : [origMat];
        let isOuterShell = false;

        mats.forEach((m) => {
          const matName = m.name.toLowerCase();
          if (m instanceof THREE.MeshStandardMaterial) {
            m.envMapIntensity = 1.4;

            if (matName.includes("primary")) {
              m.metalness = 0.55;
              m.roughness = 0.18;
              m.envMapIntensity = 1.5;
              isOuterShell = true;
            } else if (matName.includes("glass")) {
              m.roughness = 0.05;
              m.metalness = 0.15;
              m.envMapIntensity = 1.65;
              isOuterShell = true;
            } else if (
              matName.includes("wheel.1") ||
              matName.includes("salon.0")
            ) {
              m.metalness = 0.9;
              m.roughness = 0.16;
              m.envMapIntensity = 1.45;
            }
          }
        });

        if (isOuterShell) {
          shells.push({ mesh: obj, origMaterial: origMat });
        }
      }

      const n = obj.name;
      const worldPos = new THREE.Vector3();
      obj.getWorldPosition(worldPos);
      const sideSign = worldPos.x >= 0 ? 1 : -1;
      const fbSign = worldPos.z >= 0 ? 1 : -1;

      if (n === "bonnet_dummy") {
        entries.push({
          node: obj,
          origPos: obj.position.clone(),
          explodeVec: new THREE.Vector3(0, 0.85 / scale, 0.3 / scale),
          stage: 1,
        });
      } else if (n === "boot_dummy") {
        entries.push({
          node: obj,
          origPos: obj.position.clone(),
          explodeVec: new THREE.Vector3(0, 0.72 / scale, -0.35 / scale),
          stage: 1,
        });
      } else if (
        n === "door_lf_dummy" ||
        n === "door_lr_dummy" ||
        n === "door_rf_dummy" ||
        n === "door_rr_dummy"
      ) {
        entries.push({
          node: obj,
          origPos: obj.position.clone(),
          explodeVec: new THREE.Vector3((0.75 * sideSign) / scale, 0.1 / scale, 0),
          stage: 1,
        });
      } else if (n === "Object.006") {
        entries.push({
          node: obj,
          origPos: obj.position.clone(),
          explodeVec: new THREE.Vector3(0, 0.9 / scale, 0),
          stage: 1,
        });
      } else if (n === "pered far" || n === "pered det" || n === "zad far") {
        entries.push({
          node: obj,
          origPos: obj.position.clone(),
          explodeVec: new THREE.Vector3(0, 0.12 / scale, (0.65 * fbSign) / scale),
          stage: 2,
        });
      } else if (n === "dno") {
        entries.push({
          node: obj,
          origPos: obj.position.clone(),
          explodeVec: new THREE.Vector3(0, -0.35 / scale, 0),
          stage: 3,
        });
      } else if (
        n === "wheel" ||
        n === "wheel.001" ||
        n === "wheel.002" ||
        n === "wheel.003"
      ) {
        entries.push({
          node: obj,
          origPos: obj.position.clone(),
          explodeVec: new THREE.Vector3((0.78 * sideSign) / scale, 0, 0),
          stage: 3,
        });
      }
    });

    return { clonedScene: clone, explodeEntries: entries, shellMeshes: shells };
  }, [scene]);

  useEffect(() => {
    shellMeshes.forEach(({ mesh, origMaterial }) => {
      mesh.material = xrayMode ? xrayMat : origMaterial;
    });
  }, [shellMeshes, xrayMode, xrayMat]);

  useFrame((_state, delta) => {
    const dt = Math.min(delta, 0.05);
    const lerpSpeed = reducedMotion ? 1 : 6 * dt;

    const f1 = segmentProgress(explodeProgress, 0.25, 0.5);
    const f2 = segmentProgress(explodeProgress, 0.5, 0.75);
    const f3 = segmentProgress(explodeProgress, 0.75, 1.0);

    for (const entry of explodeEntries) {
      const factor = entry.stage === 1 ? f1 : entry.stage === 2 ? f2 : f3;
      entry.node.position.x = THREE.MathUtils.lerp(
        entry.node.position.x,
        entry.origPos.x + entry.explodeVec.x * factor,
        lerpSpeed
      );
      entry.node.position.y = THREE.MathUtils.lerp(
        entry.node.position.y,
        entry.origPos.y + entry.explodeVec.y * factor,
        lerpSpeed
      );
      entry.node.position.z = THREE.MathUtils.lerp(
        entry.node.position.z,
        entry.origPos.z + entry.explodeVec.z * factor,
        lerpSpeed
      );
    }
  });

  return <primitive object={clonedScene} />;
}

useGLTF.preload("/models/ford_focus_sedan.glb");

function MinimalFallbackCar({
  xrayMode,
  onLoaded,
}: {
  xrayMode: boolean;
  onLoaded: () => void;
}) {
  useEffect(() => {
    onLoaded();
  }, [onLoaded]);

  return (
    <mesh position={[0, 0.55, 0]}>
      <boxGeometry args={[3.8, 0.85, 1.6]} />
      <meshStandardMaterial
        color="#1d4ed8"
        wireframe={xrayMode}
        metalness={0.5}
        roughness={0.25}
      />
    </mesh>
  );
}

// ============================================================================
// 2. Main Studio Scene + 3D-to-2D Hotspot Projection (Zero <Html> roots!)
// ============================================================================

export default function Car3DModel({
  explodeProgress,
  xrayMode,
  isDark,
  selectedSubsystem,
  reducedMotion,
  hotspotElementsRef,
  onModelLoaded,
}: Car3DModelProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera, size } = useThree();

  const isTransitioning = useRef(false);
  const desiredCamPos = useRef(DEFAULT_CAM_POS.clone());
  const desiredTarget = useRef(DEFAULT_TARGET.clone());
  const projVec = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    if (selectedSubsystem) {
      desiredCamPos.current.set(...selectedSubsystem.cameraPosition);
      desiredTarget.current.set(...selectedSubsystem.cameraTarget);
    } else {
      desiredCamPos.current.copy(DEFAULT_CAM_POS);
      desiredTarget.current.copy(DEFAULT_TARGET);
    }
    isTransitioning.current = true;
  }, [selectedSubsystem]);

  useFrame((_state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (isTransitioning.current && controlsRef.current) {
      const camSpeed = reducedMotion ? 1 : 4.5 * dt;
      camera.position.lerp(desiredCamPos.current, camSpeed);
      controlsRef.current.target.lerp(desiredTarget.current, camSpeed);
      controlsRef.current.update();

      if (
        camera.position.distanceTo(desiredCamPos.current) < 0.04 &&
        controlsRef.current.target.distanceTo(desiredTarget.current) < 0.04
      ) {
        isTransitioning.current = false;
      }
    }

    // Project 3D hotspot coordinates onto 2D DOM overlay buttons
    for (const spec of SUBSYSTEM_SPECS) {
      const el = hotspotElementsRef.current[spec.id];
      if (!el) continue;

      projVec.set(...spec.hotspotPosition);
      projVec.project(camera);

      const isBehind = projVec.z > 1 || projVec.z < -1;
      if (isBehind) {
        el.style.opacity = "0";
        el.style.pointerEvents = "none";
      } else {
        const x = (projVec.x * 0.5 + 0.5) * size.width;
        const y = (-projVec.y * 0.5 + 0.5) * size.height;
        el.style.opacity = "1";
        el.style.pointerEvents = "auto";
        el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      }
    }
  });

  const bgColor = isDark ? "#292c30" : "#EBEEF3";
  const fogNear = isDark ? 8 : 9;
  const fogFar = isDark ? 18 : 20;

  return (
    <>
      <color attach="background" args={[bgColor]} />
      <fog attach="fog" args={[bgColor, fogNear, fogFar]} />

      <Environment preset="city" />

      <ambientLight intensity={isDark ? 0.65 : 0.75} />
      <hemisphereLight args={["#f8fafc", bgColor, 0.85]} />
      <directionalLight
        position={[6, 9, 6]}
        intensity={2.4}
        color="#ffffff"
        castShadow
      />
      <directionalLight position={[-6, 5, -5]} intensity={1.3} color="#e2e8f0" />
      <spotLight
        position={[0, 7, -6]}
        intensity={1.5}
        angle={0.5}
        penumbra={0.85}
        color="#ffffff"
      />

      <ContactShadows
        position={[0, -0.05, 0]}
        opacity={isDark ? 0.65 : 0.45}
        scale={10}
        blur={2.2}
        far={4}
        resolution={512}
      />

      <GLBErrorBoundary
        fallback={
          <MinimalFallbackCar xrayMode={xrayMode} onLoaded={onModelLoaded} />
        }
      >
        <Suspense fallback={null}>
          <FordFocusGLB
            explodeProgress={explodeProgress}
            xrayMode={xrayMode}
            reducedMotion={reducedMotion}
            onLoaded={onModelLoaded}
          />
        </Suspense>
      </GLBErrorBoundary>

      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        enableZoom={true}
        enableDamping={true}
        minDistance={2.3}
        maxDistance={9.5}
        maxPolarAngle={Math.PI / 2 - 0.04}
        onStart={() => {
          isTransitioning.current = false;
        }}
      />
    </>
  );
}
