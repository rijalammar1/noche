"use client";
import { Edges, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { RotateCcw } from "lucide-react";
import {
  Component,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import * as THREE from "three";
import { TABLES } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { DIORAMA } from "@/lib/i18n/diorama";
import type { Table, Zone } from "@/lib/types";
import { ZONES } from "@/lib/zones";
import ZonePlan from "./ZonePlan";
interface ZoneMap3DProps {
  active: Zone | null;
  onSelect: (zone: Zone) => void;
  /** Crowd density (0–1) per zone. */
  density: Record<Zone, number>;
}

/** One colour per zone, like the categories of a seat map. */
const ZONE_COLORS: Record<Zone, string> = {
  VIP: "#ffb020",
  Stage: "#16e365",
  Floor: "#38bdf8",
  Bar: "#f472b6",
};

const CAMERA_START: [number, number, number] = [-18, 27, 31];
const INK = "#080f0f";
const DECK_HEIGHT = 0.9;
const CROWD_CAPACITY: Record<Zone, number> = {
  VIP: 14,
  Stage: 34,
  Floor: 80,
  Bar: 26,
};

const regionOf = (id: Zone) => ZONES.find((zone) => zone.id === id)!.region;
const baseY = (zone: Zone) => (zone === "VIP" ? DECK_HEIGHT : 0);

function seeded(seed: string) {
  let s = Array.from(seed).reduce(
    (n, ch) => (n * 31 + ch.charCodeAt(0)) >>> 0,
    7,
  );
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Display font family from the CSS variable, ready before the labels are drawn. */
function useDisplayFamily() {
  const [family, setFamily] = useState("sans-serif");
  useEffect(() => {
    const css = getComputedStyle(document.documentElement)
      .getPropertyValue("--font-anton")
      .trim();
    const resolved = css || "sans-serif";
    document.fonts
      .load(`20px ${resolved}`)
      .catch(() => undefined)
      .finally(() => setFamily(resolved));
  }, []);
  return family;
}

/* ---------- room ---------- */

function Floor() {
  const grid = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 64;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#070d0d";
    ctx.fillRect(0, 0, 64, 64);
    ctx.strokeStyle = "rgba(241,247,243,.08)";
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 62, 62);
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(14, 13);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, []);
  useEffect(() => () => grid.dispose(), [grid]);

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
      <planeGeometry args={[28, 26]} />
      <meshStandardMaterial map={grid} roughness={0.95} />
    </mesh>
  );
}

/** x, z, width, depth. The south wall has a gap for the entrance. */
const WALLS: [number, number, number, number][] = [
  [0, -13, 28.6, 0.3],
  [-14, 0, 0.3, 26],
  [14, 0, 0.3, 26],
  [-8.1, 13, 11.8, 0.3],
  [8.1, 13, 11.8, 0.3],
];

function Walls() {
  return (
    <group>
      {WALLS.map(([x, z, w, d]) => (
        <group key={`${x}-${z}`} position={[x, 0, z]}>
          <mesh position={[0, 0.8, 0]}>
            <boxGeometry args={[w, 1.6, d]} />
            <meshStandardMaterial color="#0d1818" roughness={0.85} />
          </mesh>
          <mesh position={[0, 1.63, 0]}>
            <boxGeometry args={[w, 0.06, d]} />
            <meshBasicMaterial
              color={ZONE_COLORS.Stage}
              transparent
              opacity={0.55}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Stage() {
  const led = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(({ clock }) => {
    if (led.current)
      led.current.emissiveIntensity =
        1.1 + Math.sin(clock.elapsedTime * 2.2) * 0.35;
  });

  return (
    <group>
      {/* platform */}
      <mesh position={[0, 0.4, -10.65]}>
        <boxGeometry args={[13.6, 0.8, 2.5]} />
        <meshStandardMaterial color="#101c1c" roughness={0.7} />
      </mesh>
      {/* LED wall */}
      <mesh position={[0, 2.5, -12.3]}>
        <boxGeometry args={[12.4, 3.4, 0.25]} />
        <meshStandardMaterial
          ref={led}
          color="#06150c"
          emissive={ZONE_COLORS.Stage}
          emissiveIntensity={1.2}
        />
      </mesh>
      {/* DJ booth and decks */}
      <mesh position={[0, 1.35, -11.1]}>
        <boxGeometry args={[4, 1.1, 1.3]} />
        <meshStandardMaterial color="#0b1313" roughness={0.6} />
      </mesh>
      {[-0.9, 0.9].map((x) => (
        <mesh key={x} position={[x, 1.95, -11.1]}>
          <cylinderGeometry args={[0.45, 0.45, 0.08, 24]} />
          <meshStandardMaterial
            color="#d8f5e4"
            emissive={ZONE_COLORS.Stage}
            emissiveIntensity={0.8}
          />
        </mesh>
      ))}
      {/* truss with lights */}
      {[-6.4, 6.4].map((x) => (
        <mesh key={x} position={[x, 2.6, -9.7]}>
          <cylinderGeometry args={[0.1, 0.1, 5.2, 8]} />
          <meshStandardMaterial color="#1a2a2a" />
        </mesh>
      ))}
      <mesh position={[0, 5.2, -9.7]}>
        <boxGeometry args={[13.2, 0.18, 0.18]} />
        <meshStandardMaterial color="#1a2a2a" />
      </mesh>
      {[-4.8, -1.6, 1.6, 4.8].map((x) => (
        <mesh key={x} position={[x, 5.0, -9.7]}>
          <sphereGeometry args={[0.2, 12, 12]} />
          <meshBasicMaterial color="#e9fff3" />
        </mesh>
      ))}
    </group>
  );
}

/** Swaying light beams from the truss. */
function Beams() {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    group.current?.children.forEach((beam, i) => {
      beam.rotation.z = Math.sin(t * 0.6 + i * 1.7) * 0.38;
      beam.rotation.x = Math.cos(t * 0.5 + i * 1.1) * 0.22;
    });
  });

  return (
    <group ref={group} position={[0, 5.1, -9.7]}>
      {[-4.8, -1.6, 1.6, 4.8].map((x, i) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, -3.1, 0]}>
            <coneGeometry args={[1.7, 6.2, 24, 1, true]} />
            <meshBasicMaterial
              color={i % 2 ? "#e9fff3" : ZONE_COLORS.Stage}
              transparent
              opacity={0.07}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

const SPEAKERS: [number, number][] = [
  [-12.7, 10.8],
  [-6.4, 10.8],
  [5.5, 10.8],
  [11.8, -11.8],
];

/** VIP deck, bar, speakers, storage, toilets and the entrance. */
function Furniture() {
  const bar = regionOf("Bar");
  const vip = regionOf("VIP");
  const counterX = bar.x + bar.width - 0.7;
  const counterZ = bar.y + bar.height / 2;
  const span = bar.height - 2;
  const stools = Array.from(
    { length: 8 },
    (_, i) => counterZ - span / 2 + (i * span) / 7,
  );

  return (
    <group>
      {/* raised VIP deck */}
      <mesh
        position={[
          vip.x + vip.width / 2,
          DECK_HEIGHT / 2,
          vip.y + vip.height / 2,
        ]}
      >
        <boxGeometry args={[vip.width, DECK_HEIGHT, vip.height]} />
        <meshStandardMaterial color="#0f1b1b" roughness={0.8} />
        <Edges color={ZONE_COLORS.VIP} threshold={15} />
      </mesh>

      {/* bar counter with a glowing top edge, and stools */}
      <mesh position={[counterX, 0.6, counterZ]}>
        <boxGeometry args={[1.1, 1.2, bar.height - 0.8]} />
        <meshStandardMaterial color="#13201f" roughness={0.6} />
      </mesh>
      <mesh position={[counterX, 1.23, counterZ]}>
        <boxGeometry args={[1.2, 0.05, bar.height - 0.6]} />
        <meshBasicMaterial color={ZONE_COLORS.Bar} />
      </mesh>
      {stools.map((z) => (
        <mesh key={z} position={[counterX - 1.1, 0.4, z]}>
          <cylinderGeometry args={[0.28, 0.22, 0.8, 12]} />
          <meshStandardMaterial color="#1b2b2a" />
        </mesh>
      ))}

      {SPEAKERS.map(([x, z]) => (
        <mesh key={`${x}-${z}`} position={[x, 0.9, z]}>
          <boxGeometry args={[0.9, 1.8, 0.9]} />
          <meshStandardMaterial color="#0b1212" roughness={0.7} />
        </mesh>
      ))}

      <mesh position={[-10.45, 0.4, -10.3]}>
        <boxGeometry args={[4.3, 0.8, 3]} />
        <meshStandardMaterial color="#0c1515" />
      </mesh>
      <mesh position={[10.6, 0.4, 10.3]}>
        <boxGeometry args={[4, 0.8, 2.6]} />
        <meshStandardMaterial color="#0c1515" />
      </mesh>

      {/* entrance strip */}
      <mesh position={[0, 0.02, 12.7]}>
        <boxGeometry args={[4, 0.04, 0.5]} />
        <meshBasicMaterial color={ZONE_COLORS.Stage} />
      </mesh>
    </group>
  );
}

/** LED tiles on the dance floor; they pulse harder the busier it gets. */
function LedFloor({ heat }: { heat: number }) {
  const { x, y, width, height } = regionOf("Floor");
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  const tiles = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#050a0a";
    ctx.fillRect(0, 0, 128, 128);
    const rand = seeded("led");
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        ctx.fillStyle = `rgba(255,255,255,${0.25 + rand() * 0.75})`;
        ctx.fillRect(c * 32 + 3, r * 32 + 3, 26, 26);
      }
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set((width - 0.4) / 4, (height - 0.4) / 4);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, [width, height]);
  useEffect(() => () => tiles.dispose(), [tiles]);

  useFrame(({ clock }) => {
    if (mat.current)
      mat.current.emissiveIntensity =
        0.35 +
        heat * 0.5 +
        Math.sin(clock.elapsedTime * 3) * 0.12 * (0.3 + heat);
  });

  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[x + width / 2, 0.02, y + height / 2]}
    >
      <planeGeometry args={[width - 0.4, height - 0.4]} />
      <meshStandardMaterial
        ref={mat}
        map={tiles}
        emissiveMap={tiles}
        emissive={ZONE_COLORS.Floor}
        emissiveIntensity={0.5}
      />
    </mesh>
  );
}

/* ---------- zones, tables, crowd, labels ---------- */

interface ZoneSlabProps {
  zone: Zone;
  heat: number;
  active: boolean;
  hovered: boolean;
  onSelect: (zone: Zone) => void;
  onHover: (zone: Zone | null) => void;
}

/** Translucent colour plate over a zone: the clickable, colour-coded "category" of the map. */
function ZoneSlab({
  zone,
  heat,
  active,
  hovered,
  onSelect,
  onHover,
}: ZoneSlabProps) {
  const { x, y, width, height } = regionOf(zone);
  const color = ZONE_COLORS[zone];
  const mat = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(({ clock }, dt) => {
    const m = mat.current;
    if (!m) return;
    const pulse = active ? Math.sin(clock.elapsedTime * 3) * 0.1 : 0;
    const opacity = active
      ? 0.6 + pulse
      : 0.14 + heat * 0.3 + (hovered ? 0.14 : 0);
    m.opacity = THREE.MathUtils.damp(m.opacity, opacity, 6, dt);
    m.emissiveIntensity = THREE.MathUtils.damp(
      m.emissiveIntensity,
      active ? 1.2 : 0.2 + heat * 0.6,
      6,
      dt,
    );
  });

  return (
    <mesh
      position={[x + width / 2, baseY(zone) + 0.06, y + height / 2]}
      onClick={(e) => {
        if (e.delta > 4) return;
        e.stopPropagation();
        onSelect(zone);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(zone);
      }}
      onPointerOut={() => onHover(null)}
    >
      <boxGeometry args={[width - 0.2, 0.1, height - 0.2]} />
      <meshStandardMaterial
        ref={mat}
        color={color}
        emissive={color}
        transparent
        opacity={0.2}
        depthWrite={false}
      />
    </mesh>
  );
}

/** A table with booth seating around it, open towards the middle of the room. */
function TableSet({ table, active }: { table: Table; active: boolean }) {
  const y = baseY(table.zone);
  const radius = 0.55 + table.capacity * 0.04;
  const color = ZONE_COLORS[table.zone];
  const facing = Math.atan2(-table.x, -table.z);

  return (
    <group position={[table.x, y, table.z]} rotation={[0, facing, 0]}>
      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[radius, radius, 0.1, 24]} />
        <meshStandardMaterial
          color={active ? color : "#cfe6da"}
          emissive={color}
          emissiveIntensity={active ? 0.6 : 0.08}
        />
      </mesh>
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.5, 8]} />
        <meshStandardMaterial color="#0b1313" />
      </mesh>
      <mesh position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, Math.PI * 0.75]}>
        <torusGeometry args={[radius + 0.55, 0.28, 8, 28, Math.PI * 1.5]} />
        <meshStandardMaterial
          color="#14302a"
          emissive={color}
          emissiveIntensity={active ? 0.45 : 0.1}
          roughness={0.7}
        />
      </mesh>
    </group>
  );
}

/** Instanced people: more of them appear (and bounce more) as a zone gets busier. */
function Crowd({
  density,
  scale,
}: {
  density: Record<Zone, number>;
  scale: number;
}) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const people = useMemo(() => {
    const list: {
      zone: Zone;
      rank: number;
      x: number;
      z: number;
      y: number;
      phase: number;
    }[] = [];
    for (const zone of ZONES) {
      const rand = seeded(`${zone.id}-crowd`);
      const { x, y, width, height } = zone.region;
      const count = Math.round(CROWD_CAPACITY[zone.id] * scale);
      for (let i = 0; i < count; i++) {
        list.push({
          zone: zone.id,
          rank: i / count,
          x: x + 0.7 + rand() * (width - 1.4),
          z: y + 0.7 + rand() * (height - 1.4),
          y: baseY(zone.id),
          phase: rand() * 6.28,
        });
      }
    }
    return list;
  }, [scale]);
  const scales = useMemo(() => new Float32Array(people.length), [people]);

  useLayoutEffect(() => {
    const m = mesh.current;
    if (!m) return;
    const base = new THREE.Color("#e6f4ec");
    const tint = new THREE.Color();
    people.forEach((p, i) => {
      tint.set(ZONE_COLORS[p.zone]);
      m.setColorAt(i, base.clone().lerp(tint, 0.35));
    });
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [people]);

  useFrame(({ clock }, dt) => {
    const m = mesh.current;
    if (!m) return;
    const t = clock.elapsedTime;
    people.forEach((p, i) => {
      const heat = density[p.zone] ?? 0;
      scales[i] = THREE.MathUtils.damp(scales[i], p.rank < heat ? 1 : 0, 5, dt);
      const s = scales[i];
      const bounce =
        Math.abs(Math.sin(t * (2.2 + p.phase * 0.1) + p.phase)) *
        0.14 *
        (0.4 + heat);
      dummy.position.set(p.x, p.y + (0.42 + bounce) * s, p.z);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, people.length]}
      frustumCulled={false}
    >
      <capsuleGeometry args={[0.17, 0.5, 3, 6]} />
      <meshStandardMaterial roughness={0.6} />
    </instancedMesh>
  );
}

interface ZoneLabelProps {
  zone: Zone;
  name: string;
  family: string;
  active: boolean;
  onSelect: (zone: Zone) => void;
}

/** Name plate floating above a zone (a sprite, so it always faces the camera). */
function ZoneLabel({ zone, name, family, active, onSelect }: ZoneLabelProps) {
  const { x, y, width, height } = regionOf(zone);
  const color = ZONE_COLORS[zone];

  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 112;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = active ? color : "rgba(8,15,15,.9)";
    ctx.fillRect(4, 4, 504, 104);
    ctx.strokeStyle = active ? "#f1f7f3" : "rgba(241,247,243,.35)";
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, 504, 104);
    ctx.fillStyle = color;
    ctx.fillRect(4, 4, 16, 104);

    const label = name.toUpperCase();
    let size = 44;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (; size > 20; size -= 2) {
      ctx.font = `${size}px ${family}`;
      if (ctx.measureText(label).width <= 440) break;
    }
    ctx.font = `${size}px ${family}`;
    ctx.fillStyle = active ? "#041008" : "#f1f7f3";
    ctx.fillText(label, 268, 58);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, [name, family, active, color]);
  useEffect(() => () => texture.dispose(), [texture]);

  const lift = baseY(zone) + (zone === "Bar" ? 2.7 : 3.3) + (active ? 0.4 : 0);

  return (
    <sprite
      position={[x + width / 2, lift, y + height / 2]}
      scale={[7, 1.53, 1]}
      renderOrder={10}
      onClick={(e) => {
        if (e.delta > 4) return;
        e.stopPropagation();
        onSelect(zone);
      }}
    >
      <spriteMaterial map={texture} transparent depthTest={false} />
    </sprite>
  );
}

/** Reset button support, and lets a vertical swipe scroll the page on touch screens. */
function CameraRig({ resetKey }: { resetKey: number }) {
  const camera = useThree((s) => s.camera);
  const gl = useThree((s) => s.gl);
  const controls = useThree((s) => s.controls) as unknown as {
    target: THREE.Vector3;
    update: () => void;
  } | null;

  useEffect(() => {
    gl.domElement.style.touchAction = "pan-y";
  }, [gl, controls]);

  useEffect(() => {
    if (resetKey === 0) return;
    camera.position.set(...CAMERA_START);
    controls?.target.set(0, 0, 0);
    controls?.update();
  }, [resetKey, camera, controls]);

  return null;
}

interface SceneProps extends ZoneMap3DProps {
  names: Record<Zone, string>;
  family: string;
  lite: boolean;
  resetKey: number;
}

function Scene({
  active,
  onSelect,
  density,
  names,
  family,
  lite,
  resetKey,
}: SceneProps) {
  const [hover, setHover] = useState<Zone | null>(null);
  useEffect(() => {
    document.body.style.cursor = hover ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hover]);

  return (
    <>
      <color attach="background" args={["#050909"]} />
      <fog attach="fog" args={[INK, 48, 95]} />
      <ambientLight intensity={0.55} />
      <hemisphereLight args={["#bfeedd", "#05100d", 0.45]} />
      <directionalLight position={[8, 18, 10]} intensity={0.9} />
      <pointLight
        position={[0, 4, -9]}
        color={ZONE_COLORS.Stage}
        intensity={60}
        distance={26}
        decay={2}
      />
      <pointLight
        position={[0, 6, 4]}
        color={ZONE_COLORS.Floor}
        intensity={40}
        distance={24}
        decay={2}
      />

      <Floor />
      <Walls />
      <Stage />
      {!lite && <Beams />}
      <Furniture />
      <LedFloor heat={density.Floor ?? 0} />

      {ZONES.map((zone) => (
        <ZoneSlab
          key={zone.id}
          zone={zone.id}
          heat={density[zone.id] ?? 0}
          active={zone.id === active}
          hovered={zone.id === hover}
          onSelect={onSelect}
          onHover={setHover}
        />
      ))}
      {TABLES.map((table) => (
        <TableSet key={table.id} table={table} active={table.zone === active} />
      ))}
      <Crowd density={density} scale={lite ? 0.4 : 1} />
      {ZONES.map((zone) => (
        <ZoneLabel
          key={zone.id}
          zone={zone.id}
          name={names[zone.id]}
          family={family}
          active={zone.id === active}
          onSelect={onSelect}
        />
      ))}

      <OrbitControls
        makeDefault
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={0.7}
        minDistance={26}
        maxDistance={58}
        minPolarAngle={0.5}
        maxPolarAngle={1.25}
      />
      <CameraRig resetKey={resetKey} />
    </>
  );
}

function MapCanvas(props: ZoneMap3DProps) {
  const { t, locale } = useI18n();
  const d = DIORAMA[locale];
  const wrap = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(true);
  const [resetKey, setResetKey] = useState(0);
  const [lite] = useState(
    () => document.documentElement.dataset.quality === "lite",
  );
  const family = useDisplayFamily();
  const names = useMemo(
    () =>
      Object.fromEntries(
        ZONES.map((zone) => [zone.id, t.zones[zone.id].name]),
      ) as Record<Zone, string>,
    [t],
  );

  // Stop rendering while the map is off screen.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setLive(entry.isIntersecting),
      {
        threshold: 0.05,
      },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={wrap} className="relative h-full w-full">
      <Canvas
        frameloop={live ? "always" : "never"}
        dpr={lite ? 1 : [1, 1.5]}
        camera={{ position: CAMERA_START, fov: 36, near: 0.5, far: 160 }}
        gl={{ antialias: !lite, powerPreference: "high-performance" }}
      >
        <Scene
          {...props}
          names={names}
          family={family}
          lite={lite}
          resetKey={resetKey}
        />
      </Canvas>

      <p className="label pointer-events-none absolute bottom-3 left-3 !text-[9px]">
        {d.drag}
      </p>
      <button
        type="button"
        onClick={() => setResetKey((n) => n + 1)}
        aria-label={d.reset}
        title={d.reset}
        className="absolute bottom-2 right-2 grid h-8 w-8 place-items-center border border-white/15 bg-ink/80 transition hover:border-acid hover:text-acid"
      >
        <RotateCcw size={13} />
      </button>
    </div>
  );
}

/** If WebGL cannot start, the CSS diorama is shown instead. */
/** If WebGL cannot start, the CSS diorama is shown instead, and the reason is logged. */
class MapBoundary extends Component<
  { fallback: (message: string) => ReactNode; children: ReactNode },
  { error: Error | null }
> {
  state: { error: Error | null } = { error: null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  componentDidCatch(error: Error) {
    console.error(
      "[ZoneMap3D] the WebGL map failed, showing the CSS diorama instead:",
      error,
    );
  }
  render() {
    return this.state.error
      ? this.props.fallback(this.state.error.message)
      : this.props.children;
  }
}

export default function ZoneMap3D(props: ZoneMap3DProps) {
  return (
    <MapBoundary
      fallback={(message) => {
        const debug =
          process.env.NODE_ENV !== "production" ||
          window.location.search.includes("debug");
        return (
          <div className="relative h-full w-full">
            <ZonePlan {...props} />
            {debug && (
              <p className="pointer-events-none absolute inset-x-3 bottom-3 z-10 line-clamp-3 bg-ink/90 p-2 text-[10px] text-red-300">
                3D map error: {message}
              </p>
            )}
          </div>
        );
      }}
    >
      <MapCanvas {...props} />
    </MapBoundary>
  );
}
