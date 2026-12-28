import type { Locale } from "./locale";

export interface Reason {
  title: string;
  text: string;
}

/** "Why Noche": reasons to pick the club itself (not the booking steps, those are in "How it works"). */
export const WHY_REASONS: Record<Locale, Reason[]> = {
  en: [
    {
      title: "Music comes first",
      text: "Resident and international DJs every Friday and Saturday, on a full-range system with subs. Six hours of music, no filler.",
    },
    {
      title: "Four rooms in one",
      text: "Stage front, dance floor, bar side or the VIP deck: one sound system, four ways to spend the night.",
    },
    {
      title: "A table for your crew",
      text: "Every group gets a home base, so the night is about the music and not about hunting for a spot.",
    },
    {
      title: "Open late, clear rules",
      text: "Doors at 21:00 and music until late. 18+ with a valid ID and smart casual dress, so everyone knows the rules before they arrive.",
    },
  ],
  id: [
    {
      title: "Musik nomor satu",
      text: "DJ residen dan internasional setiap Jumat dan Sabtu, dengan sound system full-range plus subwoofer. Enam jam musik tanpa basa-basi.",
    },
    {
      title: "Empat ruang dalam satu",
      text: "Depan panggung, lantai dansa, sisi bar, atau dek VIP: satu sound system, empat cara menikmati malam.",
    },
    {
      title: "Meja untuk kelompokmu",
      text: "Setiap grup punya basecamp sendiri, jadi malamnya soal musik, bukan berebut tempat.",
    },
    {
      title: "Buka sampai larut, aturan jelas",
      text: "Pintu buka 21:00 dan musik sampai larut. Usia 18+ dengan ID valid dan smart casual, jadi semua tahu aturannya sebelum datang.",
    },
  ],
};
