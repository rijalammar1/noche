"use client";
import Heading from "@/components/ui/Heading";
import Photo from "@/components/ui/Photo";
import Reveal from "@/components/ui/Reveal";
import { WHY_IMAGE } from "@/lib/data/section-images";
import { useI18n } from "@/lib/i18n";
import { HOME } from "@/lib/i18n/home";
import { WHY_REASONS } from "@/lib/i18n/why";

export default function WhyUs() {
  const { locale } = useI18n();
  const w = HOME[locale].why;
  const reasons = WHY_REASONS[locale];

  return (
    <section className="px-5 py-20 md:px-10">
      <div className="mx-auto grid max-w-7xl items-center gap-12 md:grid-cols-[1fr_1.15fr] md:gap-16">
        {/* Photo on the left, hidden on phones */}
        <div className="hidden max-w-md md:block">
          <Photo
            src={WHY_IMAGE.src}
            speed={0.04}
            className="aspect-[4/5] w-full"
          />
        </div>

        {/* Heading and reasons share one column, centred vertically against the photo */}
        <div>
          <Heading
            first={w.title1}
            accent={w.title2}
            className="font-display text-5xl leading-[.95] md:text-7xl"
          />
          <ul className="mt-9 divide-y divide-white/10 border-y border-white/10">
            {reasons.map((reason, i) => (
              <li key={reason.title}>
                <Reveal
                  delay={i * 100}
                  className="grid grid-cols-[2.25rem_1fr] gap-x-4 py-6"
                >
                  <span className="pt-0.5 font-display text-sm text-acid">
                    0{i + 1}
                  </span>
                  <div>
                    <h3 className="font-display text-base leading-snug tracking-wide">
                      {reason.title.toUpperCase()}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/55">
                      {reason.text}
                    </p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
