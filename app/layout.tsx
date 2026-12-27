import type { Metadata, Viewport } from "next";
import { Inter, Michroma } from "next/font/google";
import AgeGate from "@/components/layout/AgeGate";
import Intro from "@/components/layout/Intro";
import Konami from "@/components/layout/Konami";
import MiniPlayer from "@/components/sound/MiniPlayer";
import { SoundProvider } from "@/components/sound/SoundProvider";
import { AGE_FLAG_SCRIPT } from "@/lib/age";
import { LocaleProvider } from "@/lib/i18n";
import { BASE, THEME_CSS } from "@/lib/theme";
import "./globals.css";
import "./effects.css";

// Display font. The CSS variable keeps its old name (--font-anton) so the font-display class and the poster canvases pick it up unchanged.
const display = Michroma({
  weight: "400",
  subsets: ["latin", "latin-ext"],
  variable: "--font-anton",
});
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://nocturne-rouge-beta.vercel.app";
const TITLE = "NOCHE — Table Reservations";
const DESCRIPTION =
  "Underground electronic nights. Pick your night, choose your table in 3D and schedule your drinks.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "website",
    siteName: "NOCHE",
  },
};

export const viewport: Viewport = {
  themeColor: BASE.ink,
  colorScheme: "dark",
};

/** Runs before first paint so returning visitors never see the intro flash. */
const INTRO_FLAG = `(function(){var r=document.documentElement;try{var skip=sessionStorage.getItem('noche-intro-seen')||matchMedia('(prefers-reduced-motion: reduce)').matches;r.dataset.intro=skip?'seen':'play'}catch(e){r.dataset.intro='seen'}})()`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${inter.variable}`}
      suppressHydrationWarning
    >
      <head>
        <style dangerouslySetInnerHTML={{ __html: THEME_CSS }} />
        <script dangerouslySetInnerHTML={{ __html: AGE_FLAG_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: INTRO_FLAG }} />
      </head>
      <body suppressHydrationWarning>
        <LocaleProvider>
          <SoundProvider>
            <AgeGate />
            <Intro />
            <Konami />
            <div aria-hidden className="grain" />
            {children}
            <MiniPlayer />
          </SoundProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
