"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { Environment, Html, Lightformer, OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { SUBSYSTEM_SPECS, type SubsystemSpec } from "@/data/workshop";

interface Car3DModelProps {
  explodeProgress: number;
  xrayMode: boolean;
  thermalMode: boolean;
  selectedSubsystem: SubsystemSpec | null;
  onSelectSubsystem: (spec: SubsystemSpec) => void;
  reducedMotion: boolean;
  theme: "dark" | "light";
}

const DEFAULT_CAM_POS = new THREE.Vector3(3.65, 1.5, 3.65);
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
  thermalMode,
  selectedSubsystem,
  onSelectSubsystem,
  reducedMotion,
  theme,
}: Car3DModelProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera } = useThree();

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

  const hoodRef = useRef<THREE.Group>(null);
  const roofRef = useRef<THREE.Group>(null);
  const frontBumperRef = useRef<THREE.Group>(null);
  const rearBumperRef = useRef<THREE.Group>(null);
  const leftSideRef = useRef<THREE.Group>(null);
  const rightSideRef = useRef<THREE.Group>(null);

  const engineRef = useRef<THREE.Group>(null);
  const radiatorRef = useRef<THREE.Group>(null);
  const fanLeftRef = useRef<THREE.Group>(null);
  const fanRightRef = useRef<THREE.Group>(null);
  const batteryRef = useRef<THREE.Group>(null);
  const exhaustRef = useRef<THREE.Group>(null);

  const wheelRefs = useRef<(THREE.Group | null)[]>([]);
  const brakeRefs = useRef<(THREE.Group | null)[]>([]);
  const strutRefs = useRef<(THREE.Group | null)[]>([]);

  const scannerPlaneRef = useRef<THREE.Mesh>(null);
  const lightBarRef = useRef<THREE.Group>(null);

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

  const bodyMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#1e40af",
        metalness: 0.42,
        roughness: 0.2,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        envMapIntensity: 1.3,
      }),
    []
  );

  const xrayBodyMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: "#00D2FF",
        wireframe: true,
        transparent: true,
        opacity: 0.26,
      }),
    []
  );

  const glassMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#091524",
        metalness: 0.12,
        roughness: 0.06,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.76,
      }),
    []
  );

  const carbonMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#111827",
        metalness: 0.3,
        roughness: 0.5,
      }),
    []
  );

  const activeBodyMat = xrayMode ? xrayBodyMaterial : bodyMaterial;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (!reducedMotion) {
      if (fanLeftRef.current) fanLeftRef.current.rotation.x += dt * 10;
      if (fanRightRef.current) fanRightRef.current.rotation.x -= dt * 10;
    }

    if (lightBarRef.current && !reducedMotion) {
      lightBarRef.current.position.x = Math.sin(t * 0.55) * 1.3;
    }

    if (scannerPlaneRef.current) {
      scannerPlaneRef.current.visible = xrayMode;
      if (xrayMode && !reducedMotion) {
        scannerPlaneRef.current.position.x = Math.sin(t * 1.8) * 2.5;
      }
    }

    const bodyFactor = segmentProgress(explodeProgress, 0.22, 0.52);
    const powerFactor = segmentProgress(explodeProgress, 0.48, 0.78);
    const wheelFactor = segmentProgress(explodeProgress, 0.72, 1.0);
    const lerpSpeed = reducedMotion ? 1 : 6 * dt;

    if (hoodRef.current) {
      hoodRef.current.position.y = THREE.MathUtils.lerp(
        hoodRef.current.position.y,
        0.88 + bodyFactor * 0.95,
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
        0.92 + bodyFactor * 1.1,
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

    if (engineRef.current) {
      engineRef.current.position.y = THREE.MathUtils.lerp(
        engineRef.current.position.y,
        0.54 + powerFactor * 0.85,
        lerpSpeed
      );
    }

    if (radiatorRef.current) {
      radiatorRef.current.position.x = THREE.MathUtils.lerp(
        radiatorRef.current.position.x,
        1.9 + powerFactor * 0.65,
        lerpSpeed
      );
      radiatorRef.current.position.y = THREE.MathUtils.lerp(
        radiatorRef.current.position.y,
        0.52 + powerFactor * 0.3,
        lerpSpeed
      );
    }

    if (batteryRef.current) {
      batteryRef.current.position.z = THREE.MathUtils.lerp(
        batteryRef.current.position.z,
        0.52 + powerFactor * 0.52,
        lerpSpeed
      );
      batteryRef.current.position.y = THREE.MathUtils.lerp(
        batteryRef.current.position.y,
        0.6 + powerFactor * 0.48,
        lerpSpeed
      );
    }

    if (exhaustRef.current) {
      exhaustRef.current.position.y = THREE.MathUtils.lerp(
        exhaustRef.current.position.y,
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

    brakeRefs.current.forEach((b, i) => {
      if (!b) return;
      const side = wheelSigns[i];
      b.position.z = THREE.MathUtils.lerp(
        b.position.z,
        side * (0.76 + wheelFactor * 0.45),
        lerpSpeed
      );
    });

    strutRefs.current.forEach((s, i) => {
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

  const engineColor = thermalMode ? "#ef4444" : "#64748b";
  const engineEmissive = thermalMode ? "#dc2626" : "#000000";
  const radiatorColor = thermalMode ? "#f59e0b" : "#38bdf8";
  const rotorColor = thermalMode ? "#f97316" : "#cbd5e1";
  const exhaustColor = thermalMode ? "#ea580c" : "#cbd5e1";
  const bgHex = theme === "dark" ? "#090B0E" : "#E2E8F0";

  return (
    <>
      <color attach="background" args={[bgHex]} />
      <fog attach="fog" args={[bgHex, 9, 20]} />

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
          intensity={1.6}
          color="#00D2FF"
          position={[-5, 2, 3]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[6, 1.5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#f8fafc"
          position={[5, 2, -3]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[6, 1.5, 1]}
        />
      </Environment>

      <ambientLight intensity={0.75} />
      <hemisphereLight args={["#ffffff", "#1e293b", 0.7]} />
      <directionalLight position={[5, 8, 5]} intensity={1.8} color="#ffffff" />
      <directionalLight position={[-6, 4, -4]} intensity={1.0} color="#00D2FF" />

      <group ref={lightBarRef} position={[0, 3.0, 0]}>
        <mesh position={[0, 0, 0.75]}>
          <boxGeometry args={[3.4, 0.035, 0.12]} />
          <meshBasicMaterial color="#e0f7ff" />
        </mesh>
        <mesh position={[0, 0, -0.75]}>
          <boxGeometry args={[3.4, 0.035, 0.12]} />
          <meshBasicMaterial color="#00D2FF" />
        </mesh>
      </group>

      <gridHelper
        args={[16, 32, "#00D2FF", theme === "dark" ? "#1e293b" : "#94a3b8"]}
        position={[0, 0, 0]}
      />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <planeGeometry args={[18, 18]} />
        <meshStandardMaterial color={bgHex} roughness={0.8} metalness={0.2} />
      </mesh>

      <mesh ref={scannerPlaneRef} position={[0, 1.0, 0]} visible={false}>
        <boxGeometry args={[0.04, 2.2, 3.2]} />
        <meshBasicMaterial
          color="#00D2FF"
          transparent
          opacity={0.55}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Chassis */}
      <group position={[0, 0.34, 0]}>
        <mesh>
          <boxGeometry args={[3.8, 0.1, 1.48]} />
          <meshStandardMaterial
            color={xrayMode ? "#00D2FF" : "#1e293b"}
            wireframe={xrayMode}
            metalness={0.6}
            roughness={0.4}
          />
        </mesh>
      </group>

      {/* Hood */}
      <group ref={hoodRef} position={[1.38, 0.88, 0]}>
        <mesh geometry={geometries.hoodGeo} material={activeBodyMat} />
      </group>

      {/* Roof & Glass */}
      <group ref={roofRef} position={[0, 0.92, 0]}>
        <mesh geometry={geometries.roofGeo} material={activeBodyMat} />
        <mesh
          material={xrayMode ? xrayBodyMaterial : glassMaterial}
          position={[-0.35, 0.5, 0]}
        >
          <boxGeometry args={[1.15, 0.03, 1.08]} />
        </mesh>
        <mesh
          material={xrayMode ? xrayBodyMaterial : glassMaterial}
          position={[0.66, 0.24, 0]}
          rotation={[0, 0, -0.78]}
        >
          <boxGeometry args={[0.68, 0.03, 1.38]} />
        </mesh>
        <mesh
          material={xrayMode ? xrayBodyMaterial : glassMaterial}
          position={[-0.3, 0.22, 0]}
        >
          <boxGeometry args={[1.85, 0.36, 1.4]} />
        </mesh>
      </group>

      {/* Front Bumper & LED DRLs */}
      <group ref={frontBumperRef} position={[2.1, 0.6, 0]}>
        <mesh material={activeBodyMat}>
          <boxGeometry args={[0.24, 0.44, 1.64]} />
        </mesh>
        <mesh position={[0.04, -0.22, 0]} material={carbonMaterial}>
          <boxGeometry args={[0.3, 0.06, 1.68]} />
        </mesh>
        <mesh position={[0.14, 0.08, 0.56]}>
          <boxGeometry args={[0.04, 0.06, 0.34]} />
          <meshBasicMaterial color="#00D2FF" />
        </mesh>
        <mesh position={[0.14, 0.08, -0.56]}>
          <boxGeometry args={[0.04, 0.06, 0.34]} />
          <meshBasicMaterial color="#00D2FF" />
        </mesh>
      </group>

      {/* Rear Bumper & Taillight */}
      <group ref={rearBumperRef} position={[-2.08, 0.62, 0]}>
        <mesh material={activeBodyMat}>
          <boxGeometry args={[0.24, 0.48, 1.64]} />
        </mesh>
        <mesh position={[-0.04, -0.24, 0]} material={carbonMaterial}>
          <boxGeometry args={[0.28, 0.08, 1.5]} />
        </mesh>
        <mesh position={[-0.13, 0.14, 0]}>
          <boxGeometry args={[0.035, 0.055, 1.42]} />
          <meshBasicMaterial color="#ef4444" />
        </mesh>
      </group>

      {/* Side Bodies */}
      <group ref={leftSideRef} position={[0, 0.36, 0.84]}>
        <mesh geometry={geometries.sideGeo} material={activeBodyMat} />
      </group>
      <group ref={rightSideRef} position={[0, 0.36, -0.84]}>
        <mesh geometry={geometries.sideGeo} material={activeBodyMat} />
      </group>

      {/* Powertrain */}
      <group
        ref={engineRef}
        position={[1.35, 0.54, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectSubsystem(getSpec("engine"));
        }}
      >
        <mesh>
          <boxGeometry args={[0.72, 0.4, 0.5]} />
          <meshStandardMaterial
            color={engineColor}
            emissive={engineEmissive}
            emissiveIntensity={thermalMode ? 0.85 : 0}
            metalness={0.8}
            roughness={0.28}
          />
        </mesh>
        <mesh position={[0, 0.24, 0]}>
          <boxGeometry args={[0.6, 0.08, 0.34]} />
          <meshStandardMaterial color="#00D2FF" metalness={0.6} roughness={0.25} />
        </mesh>
      </group>

      <group
        ref={radiatorRef}
        position={[1.9, 0.52, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectSubsystem(getSpec("radiator"));
        }}
      >
        <mesh>
          <boxGeometry args={[0.09, 0.38, 0.94]} />
          <meshStandardMaterial
            color={radiatorColor}
            emissive={thermalMode ? "#f59e0b" : "#000000"}
            emissiveIntensity={thermalMode ? 0.65 : 0}
            metalness={0.7}
            roughness={0.3}
          />
        </mesh>
        <group ref={fanLeftRef} position={[-0.07, 0, 0.24]}>
          <mesh>
            <boxGeometry args={[0.04, 0.24, 0.035]} />
            <meshStandardMaterial color="#00D2FF" />
          </mesh>
          <mesh>
            <boxGeometry args={[0.04, 0.035, 0.24]} />
            <meshStandardMaterial color="#00D2FF" />
          </mesh>
        </group>
        <group ref={fanRightRef} position={[-0.07, 0, -0.24]}>
          <mesh>
            <boxGeometry args={[0.04, 0.24, 0.035]} />
            <meshStandardMaterial color="#00D2FF" />
          </mesh>
          <mesh>
            <boxGeometry args={[0.04, 0.035, 0.24]} />
            <meshStandardMaterial color="#00D2FF" />
          </mesh>
        </group>
      </group>

      <group
        ref={batteryRef}
        position={[1.1, 0.6, 0.52]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectSubsystem(getSpec("battery"));
        }}
      >
        <mesh>
          <boxGeometry args={[0.28, 0.2, 0.18]} />
          <meshStandardMaterial color="#1e293b" roughness={0.45} />
        </mesh>
      </group>

      <group
        ref={exhaustRef}
        position={[-0.35, 0.18, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectSubsystem(getSpec("exhaust"));
        }}
      >
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.045, 0.045, 3.0, 16]} />
          <meshStandardMaterial
            color={exhaustColor}
            emissive={thermalMode ? "#ea580c" : "#000000"}
            emissiveIntensity={thermalMode ? 0.7 : 0}
            metalness={0.88}
            roughness={0.18}
          />
        </mesh>
      </group>

      {/* Wheels, Brakes, Coilovers */}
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
              brakeRefs.current[idx] = el;
            }}
            position={[pos[0], pos[1], pos[2] * 0.87]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectSubsystem(getSpec("brakes"));
            }}
          >
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.2, 0.2, 0.045, 24]} />
              <meshStandardMaterial
                color={rotorColor}
                emissive={thermalMode ? "#f59e0b" : "#000000"}
                emissiveIntensity={thermalMode ? 0.9 : 0}
                metalness={0.85}
                roughness={0.22}
              />
            </mesh>
            <mesh position={[0.13, 0.08, 0]}>
              <boxGeometry args={[0.09, 0.14, 0.09]} />
              <meshStandardMaterial
                color={thermalMode ? "#ef4444" : "#00D2FF"}
                metalness={0.5}
                roughness={0.3}
              />
            </mesh>
          </group>

          <group
            ref={(el) => {
              strutRefs.current[idx] = el;
            }}
            position={[pos[0], 0.54, pos[2] * 0.74]}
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
              <meshStandardMaterial color="#F59E0B" metalness={0.6} roughness={0.28} />
            </mesh>
          </group>
        </group>
      ))}

      {/* 3D Hotspot Radar Pulses */}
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
                className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  reducedMotion ? "" : "animate-ping"
                } ${
                  spec.thermalZone === "high"
                    ? "bg-[#F59E0B]"
                    : "bg-[#00D2FF]"
                }`}
              />
              <span
                className={`relative inline-flex h-2.5 w-2.5 rounded-full border border-white ${
                  isSelected
                    ? "bg-white"
                    : spec.thermalZone === "high"
                    ? "bg-[#F59E0B]"
                    : "bg-[#00D2FF]"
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

