import type { Metadata, Viewport } from "next";
import { Inter, Michroma } from "next/font/google";
import { preconnect } from "react-dom";
import AgeGate from "@/components/layout/AgeGate";
import Intro from "@/components/layout/Intro";
import Konami from "@/components/layout/Konami";
import PwaRegister from "@/components/layout/PwaRegister";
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
  applicationName: "Noche",
  appleWebApp: {
    capable: true,
    title: "Noche",
    statusBarStyle: "black-translucent",
  },
  formatDetection: { telephone: false },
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
  viewportFit: "cover",
};

/** Runs before first paint so returning visitors never see the intro flash. */
const INTRO_FLAG = `(function(){var r=document.documentElement;try{var skip=sessionStorage.getItem('noche-intro-seen')||matchMedia('(prefers-reduced-motion: reduce)').matches;r.dataset.intro=skip?'seen':'play'}catch(e){r.dataset.intro='seen'}})()`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Open the connection to the photo host early (once without and once with CORS, for the poster canvases).
  preconnect("https://images.unsplash.com");
  preconnect("https://images.unsplash.com", { crossOrigin: "anonymous" });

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
            <PwaRegister />
            <div aria-hidden className="grain" />
            {children}
            <MiniPlayer />
          </SoundProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
