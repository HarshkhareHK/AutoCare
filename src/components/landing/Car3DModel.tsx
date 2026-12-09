"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { Environment, Html, Lightformer, OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { SUBSYSTEM_SPECS, type SubsystemSpec } from "@/data/workshop";

interface Car3DModelProps {
  explodeProgress: number;
  xrayMode: boolean;
  selectedSubsystem: SubsystemSpec | null;
  onSelectSubsystem: (spec: SubsystemSpec) => void;
  reducedMotion: boolean;
}

const DEFAULT_CAM_POS = new THREE.Vector3(3.65, 1.48, 3.65);
const DEFAULT_TARGET = new THREE.Vector3(0, 0.52, 0);

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function segmentProgress(progress: number, start: number, end: number) {
  return clamp01((progress - start) / (end - start));
}

export default function Car3DModel({
  explodeProgress,
  xrayMode,
  selectedSubsystem,
  onSelectSubsystem,
  reducedMotion,
}: Car3DModelProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera } = useThree();

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const isTransitioning = useRef(false);
  const desiredCamPos = useRef(DEFAULT_CAM_POS.clone());
  const desiredTarget = useRef(DEFAULT_TARGET.clone());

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

  // Named Assembly Groups
  const exteriorBodyRef = useRef<THREE.Group>(null);
  const hoodRef = useRef<THREE.Group>(null);
  const roofRef = useRef<THREE.Group>(null);
  const frontBumperRef = useRef<THREE.Group>(null);
  const rearBumperRef = useRef<THREE.Group>(null);
  const leftSideRef = useRef<THREE.Group>(null);
  const rightSideRef = useRef<THREE.Group>(null);

  const enginePowertrainRef = useRef<THREE.Group>(null);
  const coolingRadiatorRef = useRef<THREE.Group>(null);
  const fanLeftRef = useRef<THREE.Group>(null);
  const fanRightRef = useRef<THREE.Group>(null);
  const battery12vRef = useRef<THREE.Group>(null);
  const exhaustSystemRef = useRef<THREE.Group>(null);

  const wheelRefs = useRef<(THREE.Group | null)[]>([]);
  const brakesRotorsRef = useRef<(THREE.Group | null)[]>([]);
  const suspensionStrutsRef = useRef<(THREE.Group | null)[]>([]);
  const lightBarRef = useRef<THREE.Group>(null);

  // Sculpted procedural automotive geometries
  const geometries = useMemo(() => {
    const hoodShape = new THREE.Shape();
    hoodShape.moveTo(-0.66, 0.03);
    hoodShape.quadraticCurveTo(0.0, 0.08, 0.68, -0.09);
    hoodShape.lineTo(0.68, -0.15);
    hoodShape.quadraticCurveTo(0.0, 0.0, -0.66, -0.03);
    hoodShape.closePath();

    const hoodGeo = new THREE.ExtrudeGeometry(hoodShape, {
      depth: 1.56,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.025,
      bevelSegments: 4,
    });
    hoodGeo.translate(0, 0, -0.78);

    const roofShape = new THREE.Shape();
    roofShape.moveTo(-1.55, 0.0);
    roofShape.lineTo(-1.15, 0.48);
    roofShape.quadraticCurveTo(-0.35, 0.54, 0.35, 0.5);
    roofShape.lineTo(0.95, 0.0);
    roofShape.lineTo(0.8, 0.0);
    roofShape.lineTo(0.3, 0.42);
    roofShape.quadraticCurveTo(-0.35, 0.45, -1.06, 0.4);
    roofShape.lineTo(-1.4, 0.0);
    roofShape.closePath();

    const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
      depth: 1.48,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 3,
    });
    roofGeo.translate(0, 0, -0.74);

    const sideShape = new THREE.Shape();
    sideShape.moveTo(-2.0, 0.0);
    sideShape.lineTo(-1.68, 0.0);
    sideShape.absarc(-1.3, 0.0, 0.38, Math.PI, 0, true);
    sideShape.lineTo(0.92, 0.0);
    sideShape.absarc(1.3, 0.0, 0.38, Math.PI, 0, true);
    sideShape.lineTo(1.98, 0.0);
    sideShape.lineTo(2.0, 0.44);
    sideShape.quadraticCurveTo(1.35, 0.52, 0.85, 0.52);
    sideShape.lineTo(-1.92, 0.56);
    sideShape.lineTo(-2.0, 0.42);
    sideShape.closePath();

    const sideGeo = new THREE.ExtrudeGeometry(sideShape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 3,
    });
    sideGeo.translate(0, 0, -0.06);

    const helixPoints: THREE.Vector3[] = [];
    const turns = 6;
    const steps = 60;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const angle = t * turns * Math.PI * 2;
      helixPoints.push(
        new THREE.Vector3(
          Math.cos(angle) * 0.06,
          t * 0.34 - 0.17,
          Math.sin(angle) * 0.06
        )
      );
    }
    const helixCurve = new THREE.CatmullRomCurve3(helixPoints);
    const springGeo = new THREE.TubeGeometry(helixCurve, 64, 0.012, 8, false);

    return { hoodGeo, roofGeo, sideGeo, springGeo };
  }, []);

  // Per-part materials (isolated so X-Ray & hover never bleed across parts)
  const shellPaintMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#2a3444",
        metalness: 0.55,
        roughness: 0.22,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        envMapIntensity: 1.35,
      }),
    []
  );

  const shellXrayMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#F97316",
        wireframe: true,
        transparent: true,
        opacity: 0.18,
        depthWrite: false,
      }),
    []
  );

  const glassMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#0b1320",
        metalness: 0.1,
        roughness: 0.05,
        clearcoat: 1.0,
        transparent: true,
        opacity: xrayMode ? 0.14 : 0.76,
        depthWrite: !xrayMode,
      }),
    [xrayMode]
  );

  const activeShellMat = xrayMode ? shellXrayMaterial : shellPaintMaterial;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (!reducedMotion) {
      if (fanLeftRef.current) fanLeftRef.current.rotation.x += dt * 10;
      if (fanRightRef.current) fanRightRef.current.rotation.x -= dt * 10;
      if (lightBarRef.current) {
        lightBarRef.current.position.x = Math.sin(t * 0.5) * 1.25;
      }
    }

    // Staged disassembly:
    // 0.00 - 0.25: Assembled exterior
    // 0.25 - 0.50: Body panels separate outward
    // 0.50 - 0.75: Engine, radiator & 12V battery separate
    // 0.75 - 1.00: Wheels, brakes, suspension & exhaust pull apart
    const bodyFactor = segmentProgress(explodeProgress, 0.25, 0.5);
    const powerFactor = segmentProgress(explodeProgress, 0.5, 0.75);
    const wheelFactor = segmentProgress(explodeProgress, 0.75, 1.0);
    const lerpSpeed = reducedMotion ? 1 : 6 * dt;

    if (hoodRef.current) {
      hoodRef.current.position.y = THREE.MathUtils.lerp(
        hoodRef.current.position.y,
        0.88 + bodyFactor * 0.92,
        lerpSpeed
      );
      hoodRef.current.position.x = THREE.MathUtils.lerp(
        hoodRef.current.position.x,
        1.38 + bodyFactor * 0.42,
        lerpSpeed
      );
      hoodRef.current.rotation.z = THREE.MathUtils.lerp(
        hoodRef.current.rotation.z,
        -bodyFactor * 0.22,
        lerpSpeed
      );
    }

    if (roofRef.current) {
      roofRef.current.position.y = THREE.MathUtils.lerp(
        roofRef.current.position.y,
        0.92 + bodyFactor * 1.08,
        lerpSpeed
      );
    }

    if (frontBumperRef.current) {
      frontBumperRef.current.position.x = THREE.MathUtils.lerp(
        frontBumperRef.current.position.x,
        2.1 + bodyFactor * 0.85,
        lerpSpeed
      );
    }

    if (rearBumperRef.current) {
      rearBumperRef.current.position.x = THREE.MathUtils.lerp(
        rearBumperRef.current.position.x,
        -2.08 - bodyFactor * 0.85,
        lerpSpeed
      );
    }

    if (leftSideRef.current) {
      leftSideRef.current.position.z = THREE.MathUtils.lerp(
        leftSideRef.current.position.z,
        0.84 + bodyFactor * 0.85,
        lerpSpeed
      );
    }

    if (rightSideRef.current) {
      rightSideRef.current.position.z = THREE.MathUtils.lerp(
        rightSideRef.current.position.z,
        -0.84 - bodyFactor * 0.85,
        lerpSpeed
      );
    }

    if (enginePowertrainRef.current) {
      enginePowertrainRef.current.position.y = THREE.MathUtils.lerp(
        enginePowertrainRef.current.position.y,
        0.54 + powerFactor * 0.85,
        lerpSpeed
      );
    }

    if (coolingRadiatorRef.current) {
      coolingRadiatorRef.current.position.x = THREE.MathUtils.lerp(
        coolingRadiatorRef.current.position.x,
        1.9 + powerFactor * 0.65,
        lerpSpeed
      );
      coolingRadiatorRef.current.position.y = THREE.MathUtils.lerp(
        coolingRadiatorRef.current.position.y,
        0.52 + powerFactor * 0.3,
        lerpSpeed
      );
    }

    if (battery12vRef.current) {
      battery12vRef.current.position.z = THREE.MathUtils.lerp(
        battery12vRef.current.position.z,
        0.52 + powerFactor * 0.52,
        lerpSpeed
      );
      battery12vRef.current.position.y = THREE.MathUtils.lerp(
        battery12vRef.current.position.y,
        0.6 + powerFactor * 0.48,
        lerpSpeed
      );
    }

    if (exhaustSystemRef.current) {
      exhaustSystemRef.current.position.y = THREE.MathUtils.lerp(
        exhaustSystemRef.current.position.y,
        0.18 - wheelFactor * 0.42,
        lerpSpeed
      );
    }

    const wheelSigns = [1, -1, 1, -1];
    wheelRefs.current.forEach((w, i) => {
      if (!w) return;
      const side = wheelSigns[i];
      w.position.z = THREE.MathUtils.lerp(
        w.position.z,
        side * (0.88 + wheelFactor * 0.9),
        lerpSpeed
      );
    });

    brakesRotorsRef.current.forEach((b, i) => {
      if (!b) return;
      const side = wheelSigns[i];
      b.position.z = THREE.MathUtils.lerp(
        b.position.z,
        side * (0.76 + wheelFactor * 0.45),
        lerpSpeed
      );
    });

    suspensionStrutsRef.current.forEach((s, i) => {
      if (!s) return;
      const side = wheelSigns[i];
      s.position.z = THREE.MathUtils.lerp(
        s.position.z,
        side * (0.66 + wheelFactor * 0.25),
        lerpSpeed
      );
      s.position.y = THREE.MathUtils.lerp(
        s.position.y,
        0.54 + wheelFactor * 0.22,
        lerpSpeed
      );
    });

    // Smooth camera focus zoom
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
  });

  const wheelPositions: [number, number, number][] = [
    [1.3, 0.36, 0.88],
    [1.3, 0.36, -0.88],
    [-1.3, 0.36, 0.88],
    [-1.3, 0.36, -0.88],
  ];

  const getSpec = (id: string) =>
    SUBSYSTEM_SPECS.find((s) => s.id === id) ?? SUBSYSTEM_SPECS[0];

  const emissiveFor = (id: string) =>
    selectedSubsystem?.id === id || hoveredId === id ? "#F97316" : "#000000";

  return (
    <>
      <color attach="background" args={["#090B0E"]} />
      <fog attach="fog" args={["#090B0E", 9, 20]} />

      {/* Studio Softbox Reflections */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#ffffff"
          position={[0, 5, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[8, 2, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#F97316"
          position={[-5, 2, 3]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[6, 1.2, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          color="#e2e8f0"
          position={[5, 2, -3]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[6, 1.5, 1]}
        />
      </Environment>

      <ambientLight intensity={0.7} />
      <hemisphereLight args={["#ffffff", "#0f172a", 0.65]} />
      <directionalLight position={[5, 8, 5]} intensity={1.8} color="#ffffff" />
      <directionalLight position={[-6, 4, -4]} intensity={0.9} color="#F97316" />

      {/* Studio Overhead Light Bars */}
      <group ref={lightBarRef} position={[0, 3.0, 0]}>
        <mesh position={[0, 0, 0.75]}>
          <boxGeometry args={[3.4, 0.035, 0.12]} />
          <meshBasicMaterial color="#f8fafc" />
        </mesh>
        <mesh position={[0, 0, -0.75]}>
          <boxGeometry args={[3.4, 0.035, 0.12]} />
          <meshBasicMaterial color="#F97316" />
        </mesh>
      </group>

      {/* Workshop Bay Floor */}
      <gridHelper args={[16, 32, "#F97316", "#1e293b"]} position={[0, 0, 0]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <planeGeometry args={[18, 18]} />
        <meshStandardMaterial color="#090B0E" roughness={0.85} metalness={0.2} />
      </mesh>

      {/* Chassis */}
      <group name="chassis_frame" position={[0, 0.34, 0]}>
        <mesh>
          <boxGeometry args={[3.8, 0.1, 1.48]} />
          <meshStandardMaterial
            color={xrayMode ? "#F97316" : "#1e293b"}
            wireframe={xrayMode}
            metalness={0.6}
            roughness={0.4}
          />
        </mesh>
      </group>

      {/* Named Group 1: exterior_body */}
      <group ref={exteriorBodyRef} name="exterior_body">
        <group ref={hoodRef} position={[1.38, 0.88, 0]}>
          <mesh geometry={geometries.hoodGeo} material={activeShellMat} />
        </group>

        <group ref={roofRef} position={[0, 0.92, 0]}>
          <mesh geometry={geometries.roofGeo} material={activeShellMat} />
          <mesh material={glassMaterial} position={[-0.35, 0.5, 0]}>
            <boxGeometry args={[1.15, 0.03, 1.08]} />
          </mesh>
          <mesh
            material={glassMaterial}
            position={[0.66, 0.24, 0]}
            rotation={[0, 0, -0.78]}
          >
            <boxGeometry args={[0.68, 0.03, 1.38]} />
          </mesh>
          <mesh material={glassMaterial} position={[-0.3, 0.22, 0]}>
            <boxGeometry args={[1.85, 0.36, 1.4]} />
          </mesh>
        </group>

        <group ref={frontBumperRef} position={[2.1, 0.6, 0]}>
          <mesh material={activeShellMat}>
            <boxGeometry args={[0.24, 0.44, 1.64]} />
          </mesh>
          <mesh position={[0.14, 0.08, 0.56]}>
            <boxGeometry args={[0.04, 0.06, 0.34]} />
            <meshBasicMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[0.14, 0.08, -0.56]}>
            <boxGeometry args={[0.04, 0.06, 0.34]} />
            <meshBasicMaterial color="#f8fafc" />
          </mesh>
        </group>

        <group ref={rearBumperRef} position={[-2.08, 0.62, 0]}>
          <mesh material={activeShellMat}>
            <boxGeometry args={[0.24, 0.48, 1.64]} />
          </mesh>
          <mesh position={[-0.13, 0.14, 0]}>
            <boxGeometry args={[0.035, 0.055, 1.42]} />
            <meshBasicMaterial color="#ef4444" />
          </mesh>
        </group>

        <group ref={leftSideRef} position={[0, 0.36, 0.84]}>
          <mesh geometry={geometries.sideGeo} material={activeShellMat} />
        </group>
        <group ref={rightSideRef} position={[0, 0.36, -0.84]}>
          <mesh geometry={geometries.sideGeo} material={activeShellMat} />
        </group>
      </group>

      {/* Named Group 2: engine_powertrain */}
      <group
        ref={enginePowertrainRef}
        name="engine_powertrain"
        position={[1.35, 0.54, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredId("engine");
        }}
        onPointerOut={() => setHoveredId(null)}
        onClick={(e) => {
          e.stopPropagation();
          onSelectSubsystem(getSpec("engine"));
        }}
      >
        <mesh>
          <boxGeometry args={[0.72, 0.4, 0.5]} />
          <meshStandardMaterial
            color="#64748b"
            emissive={emissiveFor("engine")}
            emissiveIntensity={0.45}
            metalness={0.8}
            roughness={0.28}
          />
        </mesh>
        <mesh position={[0, 0.24, 0]}>
          <boxGeometry args={[0.6, 0.08, 0.34]} />
          <meshStandardMaterial color="#F97316" metalness={0.6} roughness={0.25} />
        </mesh>
      </group>

      {/* Named Group 3: cooling_radiator */}
      <group
        ref={coolingRadiatorRef}
        name="cooling_radiator"
        position={[1.9, 0.52, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredId("radiator");
        }}
        onPointerOut={() => setHoveredId(null)}
        onClick={(e) => {
          e.stopPropagation();
          onSelectSubsystem(getSpec("radiator"));
        }}
      >
        <mesh>
          <boxGeometry args={[0.09, 0.38, 0.94]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive={emissiveFor("radiator")}
            emissiveIntensity={0.45}
            metalness={0.7}
            roughness={0.3}
          />
        </mesh>
        <group ref={fanLeftRef} position={[-0.07, 0, 0.24]}>
          <mesh>
            <boxGeometry args={[0.04, 0.24, 0.035]} />
            <meshStandardMaterial color="#F97316" />
          </mesh>
          <mesh>
            <boxGeometry args={[0.04, 0.035, 0.24]} />
            <meshStandardMaterial color="#F97316" />
          </mesh>
        </group>
        <group ref={fanRightRef} position={[-0.07, 0, -0.24]}>
          <mesh>
            <boxGeometry args={[0.04, 0.24, 0.035]} />
            <meshStandardMaterial color="#F97316" />
          </mesh>
          <mesh>
            <boxGeometry args={[0.04, 0.035, 0.24]} />
            <meshStandardMaterial color="#F97316" />
          </mesh>
        </group>
      </group>

      {/* Named Group 4: battery_12v */}
      <group
        ref={battery12vRef}
        name="battery_12v"
        position={[1.1, 0.6, 0.52]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredId("battery");
        }}
        onPointerOut={() => setHoveredId(null)}
        onClick={(e) => {
          e.stopPropagation();
          onSelectSubsystem(getSpec("battery"));
        }}
      >
        <mesh>
          <boxGeometry args={[0.28, 0.2, 0.18]} />
          <meshStandardMaterial
            color="#1e293b"
            emissive={emissiveFor("battery")}
            emissiveIntensity={0.45}
            roughness={0.45}
          />
        </mesh>
      </group>

      {/* Named Group 5: exhaust_system */}
      <group
        ref={exhaustSystemRef}
        name="exhaust_system"
        position={[-0.35, 0.18, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredId("exhaust");
        }}
        onPointerOut={() => setHoveredId(null)}
        onClick={(e) => {
          e.stopPropagation();
          onSelectSubsystem(getSpec("exhaust"));
        }}
      >
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.045, 0.045, 3.0, 16]} />
          <meshStandardMaterial
            color="#cbd5e1"
            emissive={emissiveFor("exhaust")}
            emissiveIntensity={0.45}
            metalness={0.88}
            roughness={0.18}
          />
        </mesh>
      </group>

      {/* Named Groups 6 & 7: brakes_rotors + suspension_struts */}
      {wheelPositions.map((pos, idx) => (
        <group key={idx}>
          <group
            ref={(el) => {
              wheelRefs.current[idx] = el;
            }}
            position={pos}
          >
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.35, 0.35, 0.24, 28]} />
              <meshStandardMaterial color="#0f172a" roughness={0.85} />
            </mesh>
            {[0, 1, 2, 3, 4].map((spoke) => (
              <mesh
                key={spoke}
                rotation={[0, 0, (spoke * Math.PI * 2) / 5]}
                position={[0, 0, pos[2] > 0 ? 0.12 : -0.12]}
              >
                <boxGeometry args={[0.04, 0.4, 0.025]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.12} />
              </mesh>
            ))}
          </group>

          <group
            ref={(el) => {
              brakesRotorsRef.current[idx] = el;
            }}
            name="brakes_rotors"
            position={[pos[0], pos[1], pos[2] * 0.87]}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredId("brakes");
            }}
            onPointerOut={() => setHoveredId(null)}
            onClick={(e) => {
              e.stopPropagation();
              onSelectSubsystem(getSpec("brakes"));
            }}
          >
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.2, 0.2, 0.045, 24]} />
              <meshStandardMaterial
                color="#cbd5e1"
                emissive={emissiveFor("brakes")}
                emissiveIntensity={0.45}
                metalness={0.85}
                roughness={0.22}
              />
            </mesh>
            <mesh position={[0.13, 0.08, 0]}>
              <boxGeometry args={[0.09, 0.14, 0.09]} />
              <meshStandardMaterial color="#F97316" metalness={0.5} roughness={0.3} />
            </mesh>
          </group>

          <group
            ref={(el) => {
              suspensionStrutsRef.current[idx] = el;
            }}
            name="suspension_struts"
            position={[pos[0], 0.54, pos[2] * 0.74]}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredId("suspension");
            }}
            onPointerOut={() => setHoveredId(null)}
            onClick={(e) => {
              e.stopPropagation();
              onSelectSubsystem(getSpec("suspension"));
            }}
          >
            <mesh>
              <cylinderGeometry args={[0.03, 0.03, 0.4, 12]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.15} />
            </mesh>
            <mesh geometry={geometries.springGeo}>
              <meshStandardMaterial
                color="#F97316"
                emissive={emissiveFor("suspension")}
                emissiveIntensity={0.45}
                metalness={0.6}
                roughness={0.28}
              />
            </mesh>
          </group>
        </group>
      ))}

      {/* Pulsing Signal-Orange (#F97316) Diagnostic Hotspots */}
      {SUBSYSTEM_SPECS.map((spec) => {
        const isSelected = selectedSubsystem?.id === spec.id;
        return (
          <Html
            key={spec.id}
            position={spec.hotspotPosition}
            center
            distanceFactor={5}
            zIndexRange={[20, 0]}
          >
            <button
              type="button"
              onClick={() => onSelectSubsystem(spec)}
              title={`Inspect ${spec.name}`}
              className={`group relative flex h-4 w-4 items-center justify-center rounded-full transition-transform hover:scale-125 ${
                isSelected ? "scale-125" : ""
              }`}
            >
              <span
                className={`absolute inline-flex h-full w-full rounded-full bg-[#F97316] opacity-75 ${
                  reducedMotion ? "" : "animate-ping"
                }`}
              />
              <span
                className={`relative inline-flex h-2.5 w-2.5 rounded-full border border-white ${
                  isSelected ? "bg-white" : "bg-[#F97316]"
                }`}
              />
            </button>
          </Html>
        );
      })}

      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        enableZoom={true}
        enableDamping={true}
        minDistance={2.3}
        maxDistance={9.5}
        maxPolarAngle={Math.PI / 2 - 0.05}
        onStart={() => {
          isTransitioning.current = false;
        }}
      />
    </>
  );
}

