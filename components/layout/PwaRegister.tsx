"use client";
import { useEffect } from "react";
import { listenForInstallPrompt } from "@/lib/install";

/** Registers the service worker (production only) and keeps the install prompt for the install button. */
export default function PwaRegister() {
  useEffect(() => listenForInstallPrompt(), []);

  useEffect(() => {
    if (
      process.env.NODE_ENV !== "production" ||
      !("serviceWorker" in navigator)
    )
      return;
    const register = () => {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    };
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
    return () => window.removeEventListener("load", register);
  }, []);

  return null;
}
