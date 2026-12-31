"use client";
import { useI18n } from "@/lib/i18n";
import { OFFLINE } from "@/lib/i18n/install";

export default function OfflinePage() {
  const { locale } = useI18n();
  const o = OFFLINE[locale];

  return (
    <main className="grid min-h-screen place-items-center px-5 text-center">
      <div>
        <p className="label !text-acid">{o.eyebrow}</p>
        <h1 className="mt-4 font-display text-3xl md:text-4xl">{o.title}</h1>
        <p className="mx-auto mt-4 max-w-sm text-white/60">{o.body}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="btn btn-acid mt-8"
        >
          {o.retry}
        </button>
      </div>
    </main>
  );
}