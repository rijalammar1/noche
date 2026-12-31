import type { Locale } from "./locale";

interface DioramaText {
  label: string;
  drag: string;
  reset: string;
  view3d: string;
  view2d: string;
  /** Hint under the table picker while the 2D plan is shown. */
  hint2d: string;
}

export const DIORAMA: Record<Locale, DioramaText> = {
  en: {
    label: "Club zones in 3D",
    drag: "Drag to rotate",
    reset: "Reset view",
    view3d: "3D",
    view2d: "2D",
    hint2d: "Tap a table on the plan to select it",
  },
  id: {
    label: "Zona klub dalam 3D",
    drag: "Geser untuk memutar",
    reset: "Atur ulang tampilan",
    view3d: "3D",
    view2d: "2D",
    hint2d: "Ketuk meja di denah untuk memilihnya",
  },
};
