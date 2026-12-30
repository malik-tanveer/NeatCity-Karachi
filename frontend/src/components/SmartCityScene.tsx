import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Float,
  Html,
  OrbitControls,
  Stars,
} from "@react-three/drei";
import * as THREE from "three";
import gsap from "gsap";

export type DistrictZone = {
  name: string;
  code: string;
  position: [number, number, number];
  color: string;
};

const ZONES: DistrictZone[] = [
  { name: "Karachi West", code: "KHI-W", position: [-3.7, 0.04, -1.65], color: "#22d3ee" },
  { name: "Karachi Central", code: "KHI-C", position: [-0.6, 0.04, -2.25], color: "#60a5fa" },
  { name: "Karachi East", code: "KHI-E", position: [2.85, 0.04, -1.4], color: "#34d399" },
  { name: "Keamari", code: "KHI-KM", position: [-4.25, 0.04, 1.35], color: "#7dd3fc" },
  { name: "Karachi South", code: "KHI-S", position: [-1.25, 0.04, 2.65], color: "#38bdf8" },
  { name: "Korangi", code: "KHI-K", position: [2.2, 0.04, 2.55], color: "#818cf8" },
  { name: "Malir", code: "KHI-M", position: [4.35, 0.04, 0.2], color: "#2dd4bf" },
];

function CityBuildings({ lowPower }: { lowPower: boolean }) {
  const buildings = useMemo(() => {
    const items: Array<{
      position: [number, number, number];
      scale: [number, number, number];
      color: string;
    }> = [];
    const count = lowPower ? 54 : 96;
    for (let i = 0; i < count; i++) {
      const row = i % 12;
      const col = Math.floor(i / 12);
      const x = (row - 5.5) * 0.72;
      const z = (col - 3.5) * 0.72;
      if (Math.abs(row - 5.5) < 1.25 && Math.abs(col - 3.5) < 1.25) continue;
      const seed = Math.abs(Math.sin(i * 91.17 + 3.1));
      const height = 0.35 + seed * (lowPower ? 1.25 : 2.15);
      items.push({
        position: [x, height / 2 - 0.08, z],
        scale: [0.42 + seed * 0.26, height, 0.42 + (1 - seed) * 0.25],
        color: ["#dbe6e5", "#c8dbdd", "#b9ced1", "#f1eee7"][i % 4],
      });
    }
    return items;
  }, [lowPower]);

  return (
    <>
      {buildings.map((building, index) => (
        <mesh
          key={index}
          position={building.position}
          scale={building.scale}
          castShadow
          receiveShadow
        >
          <boxGeometry />
          <meshStandardMaterial
            color={building.color}
            roughness={0.38}
            metalness={0.18}
          />
        </mesh>
      ))}
    </>
  );
}

function Roads() {
  return (
    <>
      {[-3.15, 0, 3.15].map((x) => (
        <mesh key={`v-${x}`} position={[x, -0.04, 0]} receiveShadow>
          <boxGeometry args={[0.48, 0.05, 11.6]} />
          <meshStandardMaterial color="#1e293b" roughness={0.92} />
        </mesh>
      ))}
      {[-3.15, 0, 3.15].map((z) => (
        <mesh key={`h-${z}`} position={[0, -0.04, z]} receiveShadow>
          <boxGeometry args={[11.6, 0.05, 0.48]} />
          <meshStandardMaterial color="#1e293b" roughness={0.92} />
        </mesh>
      ))}
      {[-3.15, 0, 3.15].flatMap((x) => Array.from({ length: 12 }, (_, i) => (
        <mesh key={`v-mark-${x}-${i}`} position={[x, -0.008, -5.15 + i * 0.94]}>
          <boxGeometry args={[0.035, 0.012, 0.36]} />
          <meshBasicMaterial color="#a6c4d1" transparent opacity={0.55} />
        </mesh>
      )))}
      {[-3.15, 0, 3.15].flatMap((z) => Array.from({ length: 12 }, (_, i) => (
        <mesh key={`h-mark-${z}-${i}`} position={[-5.15 + i * 0.94, -0.008, z]}>
          <boxGeometry args={[0.36, 0.012, 0.035]} />
          <meshBasicMaterial color="#a6c4d1" transparent opacity={0.55} />
        </mesh>
      )))}
    </>
  );
}

function CityDetails() {
  const lamps = Array.from({ length: 12 }, (_, i) => {
    const side = i % 2 ? 1 : -1;
    const road = [-3.15, 0, 3.15][Math.floor(i / 4)];
    const offset = (i % 4 - 1.5) * 1.25;
    return i < 6 ? [road + side * 0.42, 0, offset] as const : [offset, 0, road + side * 0.42] as const;
  });
  return (
    <>
      <mesh position={[-5.1, -0.015, -4.85]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[1.1, 40]} />
        <meshStandardMaterial color="#0e7490" emissive="#075985" emissiveIntensity={0.25} roughness={0.3} metalness={0.4} />
      </mesh>
      <mesh position={[-4.65, 0.08, -4.15]} rotation-y={0.18}>
        <boxGeometry args={[1.5, 0.11, 0.22]} />
        <meshStandardMaterial color="#7c8d9a" roughness={0.55} metalness={0.45} />
      </mesh>
      {lamps.map(([x, , z], index) => (
        <group key={`lamp-${index}`} position={[x, 0, z]}>
          <mesh position={[0, 0.22, 0]}><cylinderGeometry args={[0.018, 0.024, 0.44, 6]} /><meshStandardMaterial color="#7c93a3" metalness={0.65} /></mesh>
          <mesh position={[0, 0.45, 0]}><sphereGeometry args={[0.045, 8, 6]} /><meshBasicMaterial color="#9de7ff" /></mesh>
        </group>
      ))}
      <group position={[0.55, 0, 0.55]}>
        <mesh position={[0, 1.08, 0]} castShadow><boxGeometry args={[0.78, 2.16, 0.72]} /><meshStandardMaterial color="#d6e7eb" roughness={0.25} metalness={0.45} /></mesh>
        <mesh position={[0, 2.28, 0]} castShadow><boxGeometry args={[0.48, 0.25, 0.48]} /><meshStandardMaterial color="#58b6cb" emissive="#0e7490" emissiveIntensity={0.35} metalness={0.4} /></mesh>
        <mesh position={[0, 2.48, 0]}><coneGeometry args={[0.24, 0.34, 4]} /><meshStandardMaterial color="#9ed3db" metalness={0.35} /></mesh>
      </group>
      {[[-1.55, -1.55], [1.55, 1.55], [-1.55, 4.55], [4.55, -1.55]].map(([x, z], index) => (
        <group key={`park-${index}`} position={[x, 0, z]}>
          <mesh position={[0, -0.01, 0]}><boxGeometry args={[1.45, 0.08, 1.45]} /><meshStandardMaterial color="#194a45" roughness={0.95} /></mesh>
          {[-0.42, 0.42].map((offset) => (
            <group key={offset} position={[offset, 0.08, offset]}>
              <mesh position={[0, 0.19, 0]}><cylinderGeometry args={[0.025, 0.035, 0.38, 6]} /><meshStandardMaterial color="#806347" /></mesh>
              <mesh position={[0, 0.44, 0]}><icosahedronGeometry args={[0.18, 1]} /><meshStandardMaterial color="#2f8067" roughness={0.9} /></mesh>
            </group>
          ))}
        </group>
      ))}
    </>
  );
}

function MovingTraffic({ lowPower }: { lowPower: boolean }) {
  const traffic = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (traffic.current && !lowPower)
      traffic.current.position.x =
        Math.sin(state.clock.elapsedTime * 0.24) * 2.6;
  });
  return (
    <group ref={traffic} position={[0, 0.12, 0]}>
      {[-3.15, 0, 3.15].map((z, index) => (
        <mesh key={z} position={[index % 2 ? -1.2 : 1.2, 0.05, z]}>
          <boxGeometry args={[0.22, 0.12, 0.42]} />
          <meshStandardMaterial
            color={["#38bdf8", "#facc15", "#34d399"][index]}
            emissive={["#0ea5e9", "#ca8a04", "#059669"][index]}
            emissiveIntensity={0.7}
          />
        </mesh>
      ))}
    </group>
  );
}

function DistrictMarkers({
  selected,
  onSelect,
}: {
  selected?: string;
  onSelect?: (district: string) => void;
}) {
  const [hovered, setHovered] = useState<string>();
  return (
    <>
      {ZONES.map((zone) => {
        const active = selected === zone.name || hovered === zone.name;
        return (
          <group key={zone.name} position={zone.position}>
            <mesh
              onPointerOver={(event) => {
                event.stopPropagation();
                setHovered(zone.name);
              }}
              onPointerOut={() => setHovered(undefined)}
              onClick={(event) => {
                event.stopPropagation();
                onSelect?.(zone.name);
              }}
              rotation-x={-Math.PI / 2}
            >
              <cylinderGeometry
                args={[active ? 0.72 : 0.58, active ? 0.72 : 0.58, 0.025, 48]}
              />
              <meshStandardMaterial
                color={zone.color}
                emissive={zone.color}
                emissiveIntensity={active ? 1.15 : 0.48}
                transparent
                opacity={active ? 0.72 : 0.38}
              />
            </mesh>
            {(active || selected === zone.name) && (
              <Html position={[0, 0.48, 0]} center distanceFactor={9}>
                <div className="whitespace-nowrap rounded-lg border border-cyan-300/30 bg-slate-950/85 px-2 py-1 text-center text-[10px] font-bold text-white shadow-xl backdrop-blur">
                  {zone.code}
                  <span className="block text-[8px] font-normal text-cyan-200">
                    {zone.name}
                  </span>
                </div>
              </Html>
            )}
          </group>
        );
      })}
    </>
  );
}

function Scene({
  lowPower,
  selected,
  onSelect,
}: {
  lowPower: boolean;
  selected?: string;
  onSelect?: (district: string) => void;
}) {
  const group = useRef<THREE.Group>(null);
  useEffect(() => {
    if (!group.current || lowPower) return;
    const animation = gsap.fromTo(group.current.scale, { x: 0.9, y: 0.9, z: 0.9 }, { x: 1, y: 1, z: 1, duration: 1.15, ease: "power3.out" });
    return () => { animation.kill(); };
  }, [lowPower]);
  useFrame((state) => {
    if (group.current && !lowPower) {
      group.current.position.y =
        Math.sin(state.clock.elapsedTime * 0.45) * 0.025;
    }
  });

  return (
    <>
      <color attach="background" args={[0x07111f]} />
      <fog attach="fog" args={[0x07111f, 8, 25]} />
      <ambientLight intensity={1.15} />
      <hemisphereLight args={[0xdffaff, 0x17243a, 1.6]} />
      <directionalLight
        position={[6, 9, 8]}
        intensity={2.8}
        color="#dbeafe"
        castShadow
      />
      <pointLight
        position={[-5, 3, -4]}
        intensity={18}
        distance={12}
        color="#38bdf8"
      />
      <pointLight
        position={[5, 2, 4]}
        intensity={14}
        distance={10}
        color="#60a5fa"
      />
        <Stars
        radius={35}
        depth={18}
        count={lowPower ? 250 : 700}
        factor={1.4}
        fade
          speed={lowPower ? 0 : 0.18}
      />
      <group ref={group}>
        <mesh position={[0, -0.13, 0]} receiveShadow>
          <cylinderGeometry args={[5.9, 6.25, 0.22, 64]} />
          <meshStandardMaterial
            color="#102235"
            roughness={0.28}
            metalness={0.45}
          />
        </mesh>
        <Roads />
        <CityBuildings lowPower={lowPower} />
        <CityDetails />
        <MovingTraffic lowPower={lowPower} />
        <DistrictMarkers selected={selected} onSelect={onSelect} />
        <Float speed={1.2} floatIntensity={0.28}>
          <mesh position={[0, 2.1, 0]}>
            <icosahedronGeometry args={[0.22, 1]} />
            <meshStandardMaterial
              color="#67e8f9"
              emissive="#0891b2"
              emissiveIntensity={1.4}
            />
          </mesh>
        </Float>
      </group>
      <ContactShadows
        position={[0, -0.26, 0]}
        opacity={0.7}
        scale={13}
        blur={2.3}
        far={7}
      />
      <OrbitControls
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        minDistance={7}
        maxDistance={18}
        minPolarAngle={0.55}
        maxPolarAngle={1.42}
        autoRotate={!lowPower}
        autoRotateSpeed={0.28}
      />
    </>
  );
}

export function SmartCityScene({
  selected,
  onSelect,
  className = "",
}: {
  selected?: string;
  onSelect?: (district: string) => void;
  className?: string;
}) {
  const lowPower =
    typeof window !== "undefined" &&
    (window.matchMedia("(max-width: 640px)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  return (
    <div
      className={`h-full w-full ${className}`}
      aria-label="Interactive 3D Karachi smart city model"
    >
      <Canvas
        frameloop={lowPower ? "demand" : "always"}
        fallback={<div className="flex h-full items-center justify-center bg-slate-950 px-6 text-center text-sm text-slate-300">Interactive 3D is unavailable in this browser. Explore the seven schematic district cards below.</div>}
        dpr={lowPower ? [1, 1.25] : [1, 1.65]}
        camera={{ position: [9.5, 7.2, 10.5], fov: 42 }}
        shadows
        gl={{
          alpha: false,
          antialias: true,
          powerPreference: lowPower ? "low-power" : "high-performance",
        }}
      >
        <Suspense fallback={null}>
          <Scene lowPower={lowPower} selected={selected} onSelect={onSelect} />
        </Suspense>
      </Canvas>
    </div>
  );
}
