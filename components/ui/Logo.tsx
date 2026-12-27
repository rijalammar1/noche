import Image from "next/image";

interface LogoProps {
  /** Pixel size of the mark. */
  size?: number;
  /** Show only the mark (for tight spaces). */
  markOnly?: boolean;
}

/** The Noche mark next to the wordmark. The mark file lives at public/logo.png. */
export default function Logo({ size = 32, markOnly = false }: LogoProps) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <Image
        src="/logo.png"
        alt={markOnly ? "Noche" : ""}
        width={size}
        height={size}
        priority
        className="rounded-lg"
        style={{ width: size, height: size }}
      />
      {!markOnly && (
        <span className="font-display text-xl tracking-wider">
          NOCHE<span className="text-acid">.</span>
        </span>
      )}
    </span>
  );
}
