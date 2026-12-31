import type { Locale } from "./locale";

export const INSTALL: Record<
  Locale,
  { install: string; ios: string; android: string; desktop: string }
> = {
  en: {
    install: "Install app",
    ios: "On iPhone: tap the Share button, then “Add to Home Screen”.",
    android:
      "Open the browser menu (⋮), then choose “Install app” or “Add to Home screen”.",
    desktop: "Click the install icon at the right end of the address bar.",
  },
  id: {
    install: "Pasang aplikasi",
    ios: "Di iPhone: ketuk tombol Bagikan, lalu pilih “Tambah ke Layar Utama”.",
    android:
      "Buka menu browser (⋮), lalu pilih “Pasang aplikasi” atau “Tambahkan ke layar utama”.",
    desktop: "Klik ikon pasang di ujung kanan address bar.",
  },
};

export const OFFLINE: Record<
  Locale,
  { eyebrow: string; title: string; body: string; retry: string }
> = {
  en: {
    eyebrow: "No connection",
    title: "YOU’RE OFFLINE.",
    body: "Check your connection and try again. Pages you have already opened are still available.",
    retry: "Try again",
  },
  id: {
    eyebrow: "Tidak ada koneksi",
    title: "KAMU SEDANG OFFLINE.",
    body: "Periksa koneksimu lalu coba lagi. Halaman yang sudah pernah dibuka tetap bisa diakses.",
    retry: "Coba lagi",
  },
};
