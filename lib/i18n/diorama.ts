import type { Locale } from "./locale";

interface DioramaText {
  label: string;
  drag: string;
  reset: string;
  view3d: string;
  view2d: string;
}

export const DIORAMA: Record<Locale, DioramaText> = {
  en: {
    label: "Club zones in 3D",
    drag: "Drag to rotate",
    reset: "Reset view",
    view3d: "3D",
    view2d: "2D",
  },
  id: {
    label: "Zona klub dalam 3D",
    drag: "Geser untuk memutar",
    reset: "Atur ulang tampilan",
    view3d: "3D",
    view2d: "2D",
  },
};
