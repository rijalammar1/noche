export type PaletteId = "noche" | "lime" | "ember" | "magenta" | "ice";

interface Palette {
  name: string;
  accent: string;
  /** Lighter shade used when hovering primary buttons. */
  hover: string;
  rgb: [number, number, number];
}

/** Add your own entry here, then point ACTIVE_PALETTE at it. */
export const PALETTES: Record<PaletteId, Palette> = {
  noche: {
    name: "Noche",
    accent: "#16e365",
    hover: "#4aee8a",
    rgb: [22, 227, 101],
  },
  lime: {
    name: "Lime",
    accent: "#c6ff00",
    hover: "#d8ff4d",
    rgb: [198, 255, 0],
  },
  ember: {
    name: "Ember",
    accent: "#ff6a2b",
    hover: "#ff8553",
    rgb: [255, 106, 43],
  },
  magenta: {
    name: "Magenta",
    accent: "#ff3d9a",
    hover: "#ff66b0",
    rgb: [255, 61, 154],
  },
  ice: {
    name: "Ice",
    accent: "#8fd3ff",
    hover: "#b3e2ff",
    rgb: [143, 211, 255],
  },
};

/** The palette the whole site uses. Change this one word to re-colour the accent. */
export const ACTIVE_PALETTE: PaletteId = "noche";

/** Base colours of the site: near-black surfaces and the light text colour (from the Noche palette). */
export const BASE = {
  ink: "#080f0f",
  coal: "#0d1616",
  steel: "#142020",
  light: "#f1f7f3",
};

export const palette = PALETTES[ACTIVE_PALETTE];
export const ACCENT = palette.accent;

/** rgba() string for canvas and SVG, e.g. accentRgba(0.16). */
export const accentRgba = (alpha: number) =>
  `rgba(${palette.rgb.join(",")},${alpha})`;

/** Hue (0–360) of an RGB colour. */
function hueOf([r, g, b]: [number, number, number]) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  if (d === 0) return 0;
  const h =
    max === r
      ? ((g - b) / d) % 6
      : max === g
        ? (b - r) / d + 2
        : (r - g) / d + 4;
  return (h * 60 + 360) % 360;
}

/** Hue of the purple stage lights in the home hero photo. */
const HERO_PHOTO_HUE = 300;

/** Degrees to rotate that photo so its lights take the accent colour. */
export const photoHueShift = Math.round(
  (hueOf(palette.rgb) - HERO_PHOTO_HUE + 360) % 360,
);

/** Overrides the Tailwind colour tokens (bg-acid, bg-ink, text-white...) and the photo tint for the whole site. */
export const THEME_CSS = `:root{--color-acid:${palette.accent};--color-acid-hover:${palette.hover};--color-ink:${BASE.ink};--color-coal:${BASE.coal};--color-steel:${BASE.steel};--color-white:${BASE.light};--photo-hue:${photoHueShift}deg}`;
