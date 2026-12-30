"use client";
import { useEffect, useRef, useState } from "react";
import { useInView } from "@/hooks/useInView";

interface PhotoProps {
  src: string;
  /** Sizing classes, e.g. "aspect-[4/5] w-full". */
  className?: string;
  /** Wipe the photo in when it scrolls into view. */
  reveal?: boolean;
  /** Parallax strength; negative moves against the scroll. 0 turns it off. */
  speed?: number;
}

export default function Photo({
  src,
  className = "",
  reveal = true,
  speed = 0,
}: PhotoProps) {
  // The outer box is what we observe; the clip-path lives on the inner layer.
  // (A fully clipped element is never reported as visible, so it must not be the observed one.)
  const { ref, inView } = useInView<HTMLDivElement>(0.15);
  const inner = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  // Parallax only runs while the photo is on (or near) the screen.
  useEffect(() => {
    const el = ref.current;
    if (!speed || !el || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    let frame = 0;
    let visible = false;

    const update = () => {
      frame = 0;
      if (!inner.current) return;
      const box = el.getBoundingClientRect();
      const offset =
        (box.top + box.height / 2 - window.innerHeight / 2) * speed;
      inner.current.style.transform = `translate3d(0, ${offset}px, 0) scale(1.2)`;
    };
    const request = () => {
      if (visible && !frame) frame = requestAnimationFrame(update);
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        request();
      },
      { rootMargin: "25% 0px" },
    );

    observer.observe(el);
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      cancelAnimationFrame(frame);
    };
  }, [speed, ref]);

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <div
        data-in={inView}
        className={`photo absolute inset-0 overflow-hidden bg-steel ${reveal ? "img-reveal" : ""}`}
      >
        {!failed && (
          <>
            <div ref={inner} className="absolute inset-0 will-change-transform">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt=""
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setFailed(true)}
                className="photo-grade h-full w-full object-cover"
              />
            </div>
            <span aria-hidden className="photo-tint absolute inset-0" />
          </>
        )}
      </div>
    </div>
  );
}
