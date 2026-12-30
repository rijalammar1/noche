import type { Locale } from "./locale";

export const INSTALL: Record<Locale, { install: string; ios: string }> = {
  en: {
    install: "Install app",
    ios: "To install: Share → Add to Home Screen",
  },
  id: {
    install: "Pasang aplikasi",
    ios: "Untuk memasang: Bagikan → Tambah ke Layar Utama",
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
