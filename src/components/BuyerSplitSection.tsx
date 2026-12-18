import React from "react";
import { motion } from "motion/react";
import { ArrowRight, Check } from "lucide-react";
import { BUYER_PATHS } from "../data/content";
import type { ProjectType } from "../config/site";

interface BuyerSplitSectionProps {
  onSelectPath: (
    projectType: ProjectType,
    assistantJobType: "Retrofit" | "New Build"
  ) => void;
}

export default function BuyerSplitSection({
  onSelectPath,
}: BuyerSplitSectionProps) {
  return (
    <section
      id="solutions"
      className="border-b border-[#DDD5C8] bg-[#F5F1EB] py-20 md:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-3xl">
          <p className="text-[15px] font-semibold text-[#4A6B5D] sm:text-base">
            Two Straightforward Ways We Work
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold leading-[1.12] tracking-[-0.02em] text-[#1F2933] sm:text-4xl lg:text-[2.75rem]">
            Tailored for Finished Homes and Ground-Up Custom Builds
          </h2>
          <p className="mt-4 text-lg leading-[1.65] text-[#3A4652]">
            Whether you live in your home today or you are framing a custom estate on the Cumberland Plateau, we size and pipe every system cleanly for the structure.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-7 lg:grid-cols-2 lg:gap-9">
          {BUYER_PATHS.map((path, index) => {
            const isBuilderCard = index === 1;

            return (
              <motion.article
                key={path.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.45,
                  delay: index * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={`flex flex-col justify-between rounded-2xl p-8 sm:p-11 transition-transform duration-200 hover:-translate-y-1 ${
                  isBuilderCard
                    ? "bg-[#1E2B26] text-white shadow-[0_24px_56px_-24px_rgba(30,43,38,0.45)]"
                    : "border border-[#DDD5C8] bg-white text-[#1F2933] shadow-[0_20px_50px_-28px_rgba(31,41,51,0.16)]"
                }`}
              >
                <div>
                  <div className="mb-6">
                    <img
                      src={path.imageSrc}
                      alt={path.imageAlt}
                      loading="lazy"
                      className="w-full aspect-video object-cover rounded-xl"
                    />
                  </div>
                  <p
                    className={`text-[15px] font-semibold ${
                      isBuilderCard ? "text-[#A7C4B5]" : "text-[#4A6B5D]"
                    }`}
                  >
                    {path.label}
                  </p>
                  <h3
                    className={`mt-3 font-display text-2xl font-semibold leading-snug tracking-tight sm:text-[1.85rem] ${
                      isBuilderCard ? "text-white" : "text-[#1F2933]"
                    }`}
                  >
                    {path.title}
                  </h3>

                  {/* Scope & Typical Range Metadata Row */}
                  <div
                    className={`mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1.5 border-y py-5 text-base ${
                      isBuilderCard
                        ? "border-white/15"
                        : "border-[#ECE6DC]"
                    }`}
                  >
                    <span
                      className={`font-semibold tabular-nums ${
                        isBuilderCard ? "text-white" : "text-[#1F2933]"
                      }`}
                    >
                      Typical scope: {path.scopeSummary}
                    </span>
                    <span
                      className={
                        isBuilderCard ? "text-white/35" : "text-[#9AA5B1]"
                      }
                      aria-hidden="true"
                    >
                      ·
                    </span>
                    <span
                      className={`font-semibold ${
                        isBuilderCard ? "text-[#B8D4C5]" : "text-[#4A6B5D]"
                      }`}
                    >
                      {path.timelineNote}
                    </span>
                  </div>

                  <ul
                    className={`mt-7 space-y-4 text-base leading-[1.6] sm:text-[17px] ${
                      isBuilderCard ? "text-[#E2EAE6]" : "text-[#3A4652]"
                    }`}
                  >
                    {path.highlights.map((highlight) => (
                      <li key={highlight} className="flex items-start gap-3.5">
                        <Check
                          className={`mt-1 h-5 w-5 shrink-0 ${
                            isBuilderCard ? "text-[#A7C4B5]" : "text-[#4A6B5D]"
                          }`}
                          aria-hidden="true"
                        />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-10 pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      onSelectPath(path.defaultProjectType, path.assistantJobType)
                    }
                    className={`inline-flex min-h-[52px] w-full sm:w-auto items-center justify-center gap-2.5 rounded-xl px-6 py-3.5 text-base font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 cursor-pointer ${
                      isBuilderCard
                        ? "bg-white text-[#1E2B26] hover:bg-[#EAF0EC] focus-visible:outline-white"
                        : "bg-[#4A6B5D] text-white hover:bg-[#385448] focus-visible:outline-[#4A6B5D]"
                    }`}
                  >
                    <span>{path.ctaLabel}</span>
                    <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
