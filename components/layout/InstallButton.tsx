"use client";
import { Download } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useI18n } from "@/lib/i18n";
import { INSTALL } from "@/lib/i18n/install";
import {
  clearInstallPrompt,
  getInstallPrompt,
  onInstallChange,
} from "@/lib/install";

type Platform = "ios" | "android" | "desktop";

/**
 * "Install app". With the browser's own prompt it installs right away; without one (iPhone, or before the
 * browser considers the site installable) it opens a short how-to for the visitor's device. Hidden once installed.
 */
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
  const [platform, setPlatform] = useState<Platform>("android");
  const [installed, setInstalled] = useState(false);
  const [help, setHelp] = useState(false);

  useEffect(() => {
    const standalone =
      matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setInstalled(standalone);
    const ua = navigator.userAgent;
    setPlatform(
      /iphone|ipad|ipod/i.test(ua)
        ? "ios"
        : /android/i.test(ua)
          ? "android"
          : "desktop",
    );
  }, []);

  if (installed) return null;

  const onClick = async () => {
    if (prompt) {
      await prompt.prompt();
      clearInstallPrompt();
      return;
    }
    setHelp((open) => !open);
  };

  return (
    <div className={className}>
      <button
        type="button"
        onClick={onClick}
        aria-expanded={prompt ? undefined : help}
        className="btn btn-ghost w-full justify-center"
      >
        <Download size={14} /> {text.install}
      </button>
      {help && !prompt && (
        <p className="mt-3 border border-white/15 bg-ink/70 p-3 text-sm leading-relaxed text-white/75">
          {text[platform]}
        </p>
      )}
    </div>
  );
}
