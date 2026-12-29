"use client";
import { RotateCcw } from "lucide-react";
import { useRef } from "react";
import type { CSSProperties, PointerEvent, ReactNode } from "react";
import { useI18n } from "@/lib/i18n";
import { DIORAMA } from "@/lib/i18n/diorama";
import type { Zone } from "@/lib/types";
import { ZONES } from "@/lib/zones";

interface ZoneDioramaProps {
  active: Zone | null;
  onSelect: (zone: Zone) => void;
  /** Crowd density (0–1) per zone: the busier a zone, the taller and brighter its block. */
  density: Record<Zone, number>;
}

const DEFAULT_VIEW = { rx: 52, rz: -32 };
const RX_RANGE: [number, number] = [34, 68];
const RZ_RANGE: [number, number] = [-100, 30];
const DRAG_THRESHOLD = 5;
/** The plan is 28 × 26 units centred on 0,0: the same coordinates as the 2D plan. */
const ORIGIN = { x: 14, y: 13 };
const DOTS_PER_ZONE = 14;
const BASE = "#0d1616";

const clamp = (value: number, [min, max]: [number, number]) =>
  Math.min(max, Math.max(min, value));

interface Prop {
  id: string;
  x: number;
  y: number;
  w: number;
  d: number;
  h: number;
  /** How much of the accent colour the block carries (0–100). */
  tone: number;
}

/** Room furniture, placed to match the 2D plan. They carry no interaction. */
const PROPS: Prop[] = [
  { id: "stage", x: -6.8, y: -11.9, w: 13.6, d: 2.5, h: 0.7, tone: 22 },
  { id: "decks", x: -2, y: -11.4, w: 4, d: 1.4, h: 1.6, tone: 38 },
  { id: "storage", x: -12.6, y: -11.8, w: 4.3, d: 3, h: 0.5, tone: 10 },
  { id: "wc", x: 8.6, y: 9, w: 4, d: 2.6, h: 0.5, tone: 10 },
  { id: "entrance", x: -2, y: 11.6, w: 4, d: 0.7, h: 0.25, tone: 75 },
  { id: "spk1", x: -12.7, y: 10.8, w: 0.9, d: 0.9, h: 1.8, tone: 18 },
  { id: "spk2", x: -6.4, y: 10.8, w: 0.9, d: 0.9, h: 1.8, tone: 18 },
  { id: "spk3", x: 5.5, y: 10.8, w: 0.9, d: 0.9, h: 1.8, tone: 18 },
  { id: "spk4", x: 11.8, y: -11.8, w: 0.9, d: 0.9, h: 1.8, tone: 18 },
];

interface Dot {
  x: number;
  y: number;
  delay: number;
}

/** A fixed scatter of crowd dots over a roof (percent coordinates), the same on every render. */
function scatter(seed: string, count: number): Dot[] {
  let s = Array.from(seed).reduce(
    (n, ch) => (n * 31 + ch.charCodeAt(0)) >>> 0,
    7,
  );
  const next = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  return Array.from({ length: count }, () => ({
    x: 10 + next() * 80,
    y: 10 + next() * 80,
    delay: next() * 2.4,
  }));
}

const DOTS = Object.fromEntries(
  ZONES.map((zone) => [zone.id, scatter(zone.id, DOTS_PER_ZONE)]),
) as Record<Zone, Dot[]>;

const mix = (tone: number) =>
  `color-mix(in srgb, var(--color-acid) ${tone}%, ${BASE})`;
const darker = (color: string, black: number) =>
  `color-mix(in srgb, ${color}, #000 ${black}%)`;

/** Roof colour plus the four wall colours (each side a little darker, which is what makes it read as solid). */
function faceColors(tone: number) {
  const top = mix(tone);
  return {
    "--top": top,
    "--c-s": darker(top, 30),
    "--c-e": darker(top, 48),
    "--c-n": darker(top, 58),
    "--c-w": darker(top, 42),
  };
}

interface BlockProps {
  x: number;
  y: number;
  w: number;
  d: number;
  h: number;
  tone: number;
  active?: boolean;
  onSelect?: () => void;
  /** Content lying on the roof (crowd dots). */
  children?: ReactNode;
  /** Label floating above the block. */
  tag?: ReactNode;
}

/** One box: four walls and a roof, sized in plan units. */
function Block({
  x,
  y,
  w,
  d,
  h,
  tone,
  active,
  onSelect,
  children,
  tag,
}: BlockProps) {
  const style = {
    "--x": x + ORIGIN.x,
    "--y": y + ORIGIN.y,
    "--w": w,
    "--d": d,
    "--h": h,
    ...faceColors(tone),
  } as CSSProperties;

  return (
    <div
      className="zd-block"
      data-active={active ? "true" : "false"}
      data-clickable={onSelect ? "true" : "false"}
      style={style}
      onClick={onSelect}
    >
      <span className="zd-face zd-n" />
      <span className="zd-face zd-w" />
      <span className="zd-face zd-e" />
      <span className="zd-face zd-s" />
      <span className="zd-face zd-top">{children}</span>
      {tag}
    </div>
  );
}

export default function ZoneDiorama({
  active,
  onSelect,
  density,
}: ZoneDioramaProps) {
  const { t, locale } = useI18n();
  const d = DIORAMA[locale];
  const frame = useRef<HTMLDivElement>(null);
  const view = useRef({ ...DEFAULT_VIEW });
  const drag = useRef<{
    x: number;
    y: number;
    rx: number;
    rz: number;
    moved: boolean;
  } | null>(null);

  // The angles live in CSS variables on the frame: dragging never re-renders React.
  const apply = () => {
    const el = frame.current;
    if (!el) return;
    el.style.setProperty("--rx", `${view.current.rx}deg`);
    el.style.setProperty("--rz", `${view.current.rz}deg`);
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    drag.current = {
      x: e.clientX,
      y: e.clientY,
      rx: view.current.rx,
      rz: view.current.rz,
      moved: false,
    };
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const start = drag.current;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (!start.moved) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      // From here on it is a drag, not a click: keep receiving the pointer even when it leaves the frame.
      start.moved = true;
      frame.current?.setAttribute("data-dragging", "true");
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    view.current.rz = clamp(start.rz + dx * 0.4, RZ_RANGE);
    view.current.rx = clamp(start.rx - dy * 0.25, RX_RANGE);
    apply();
  };

  const endDrag = () => {
    drag.current = null;
    frame.current?.removeAttribute("data-dragging");
  };

  const reset = () => {
    const el = frame.current;
    if (!el) return;
    view.current = { ...DEFAULT_VIEW };
    el.dataset.easing = "true";
    apply();
    window.setTimeout(() => {
      delete el.dataset.easing;
    }, 700);
  };

  return (
    <div
      ref={frame}
      className="zd"
      role="group"
      aria-label={d.label}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      <div className="zd-stage">
        <div className="zd-world">
          <div className="zd-floor" />

          {PROPS.map((prop) => (
            <Block key={prop.id} {...prop} />
          ))}

          {ZONES.map((zone) => {
            const heat = density[zone.id] ?? 0;
            const isActive = zone.id === active;
            const { x, y, width, height } = zone.region;
            const lit = Math.round(heat * DOTS_PER_ZONE);
            const name = t.zones[zone.id].name;

            return (
              <Block
                key={zone.id}
                x={x}
                y={y}
                w={width}
                d={height}
                h={0.9 + heat * 2.4 + (isActive ? 0.5 : 0)}
                tone={Math.min(90, 20 + heat * 55 + (isActive ? 14 : 0))}
                active={isActive}
                onSelect={() => onSelect(zone.id)}
                tag={
                  <span className="zd-tag">
                    <button
                      type="button"
                      aria-pressed={isActive}
                      aria-label={name}
                      className={`zd-tag-btn font-display ${isActive ? "zd-tag-active" : ""}`}
                    >
                      {name.toUpperCase()}
                    </button>
                  </span>
                }
              >
                {DOTS[zone.id].map((dot, i) => (
                  <i
                    key={i}
                    className="zd-dot"
                    data-on={i < lit ? "true" : "false"}
                    style={{
                      left: `${dot.x}%`,
                      top: `${dot.y}%`,
                      animationDelay: `${dot.delay}s`,
                    }}
                  />
                ))}
              </Block>
            );
          })}
        </div>
      </div>

      <p className="label pointer-events-none absolute bottom-3 left-3 !text-[9px]">
        {d.drag}
      </p>
      <button
        type="button"
        onClick={reset}
        aria-label={d.reset}
        title={d.reset}
        className="absolute bottom-2 right-2 grid h-8 w-8 place-items-center border border-white/15 bg-ink/80 transition hover:border-acid hover:text-acid"
      >
        <RotateCcw size={13} />
      </button>
    </div>
  );
}
