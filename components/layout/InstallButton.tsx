"use client";
import { Download } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  clearInstallPrompt,
  getInstallPrompt,
  onInstallChange,
} from "@/lib/install";
import { useI18n } from "@/lib/i18n";
import { INSTALL } from "@/lib/i18n/install";

/** "Install app" where the browser offers it; a how-to line on iPhone (Safari has no install prompt); nothing otherwise. */
export default function InstallButton({
  className = "",
}: {
  className?: string;
}) {
  const { locale } = useI18n();
  const text = INSTALL[locale];
  const prompt = useSyncExternalStore(
    onInstallChange,
    getInstallPrompt,
    () => null,
  );
  const [ios, setIos] = useState(false);

  useEffect(() => {
    const standalone =
      matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setIos(!standalone && /iphone|ipad|ipod/i.test(navigator.userAgent));
  }, []);

  if (prompt) {
    return (
      <button
        type="button"
        onClick={async () => {
          await prompt.prompt();
          clearInstallPrompt();
        }}
        className={`btn btn-ghost w-full justify-center ${className}`}
      >
        <Download size={14} /> {text.install}
      </button>
    );
  }
  if (ios)
    return <p className={`label text-center ${className}`}>{text.ios}</p>;
  return null;
}
