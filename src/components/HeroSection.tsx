import React, { useState } from "react";
import { motion } from "motion/react";
import { ArrowDownRight, Phone } from "lucide-react";
import {
  PRIMARY_CTA_LABEL,
  TRACKING_PHONE,
  TRACKING_PHONE_HREF,
} from "../config/site";

interface HeroSectionProps {
  onRequestEstimate: () => void;
  eyebrowOverride?: string;
  headlineOverride?: string;
  subheadlineOverride?: string;
}

const TRUST_ITEMS = [
  {
    primary: "Cookeville Vacuum Roots Since 1970",
    secondary: "Backed by our local Cookeville sales & service team",
  },
  {
    primary: "Existing Homes, New Builds & Repairs",
    secondary: "1-day retrofits, builder rough-ins & multi-brand service",
  },
  {
    primary: "3–5x Stronger Suction, Vented Outside",
    secondary: "Quieter rooms, cleaner air & 15–20+ year lifespan",
  },
];

export default function HeroSection({
  onRequestEstimate,
  eyebrowOverride,
  headlineOverride,
  subheadlineOverride,
}: HeroSectionProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <section className="relative overflow-hidden border-b border-[#DDD5C8] bg-[#F5F1EB]">
      {/* Subtle architectural warm daylight wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-gradient-to-b from-white/65 to-transparent"
      />

      <div className="relative mx-auto max-w-7xl px-5 pt-12 pb-14 sm:px-8 md:pt-20 md:pb-20">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left Column: High-Impact Editorial Typography & Clear CTAs */}
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-[15px] font-semibold text-[#4A6B5D] sm:text-base">
              {eyebrowOverride ??
                "Serving Cookeville, Crossville, Sparta & the Upper Cumberland"}
            </p>

            <h1 className="mt-4 font-display text-[clamp(2.5rem,4.5vw,4rem)] font-semibold leading-[1.07] tracking-[-0.025em] text-[#1F2933]">
              {headlineOverride ??
                "Built-In Whole-Home Central Vacuums. Zero Heavy Lifting."}
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-[1.65] text-[#3A4652] sm:text-[1.2rem]">
              {subheadlineOverride ??
                "Hospital-grade suction vented outside your living space—installed in 1 day for existing homes or seamlessly roughed-in for custom new builds."}
            </p>

            <div className="mt-9 flex flex-col gap-3.5 sm:flex-row sm:flex-wrap sm:items-center">
              <button
                type="button"
                onClick={onRequestEstimate}
                className="inline-flex min-h-[54px] items-center justify-center gap-2.5 rounded-xl bg-[#4A6B5D] px-7 py-3.5 text-base font-semibold text-white whitespace-nowrap shrink-0 shadow-[0_14px_28px_-12px_rgba(74,107,93,0.65)] transition-all duration-150 hover:bg-[#385448] hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A6B5D] cursor-pointer"
              >
                <span>{PRIMARY_CTA_LABEL}</span>
                <ArrowDownRight className="h-5 w-5" aria-hidden="true" />
              </button>

              <a
                href={TRACKING_PHONE_HREF}
                className="inline-flex min-h-[54px] items-center justify-center gap-2.5 rounded-xl border border-[#CFC6B8] bg-white px-7 py-3.5 text-base font-semibold text-[#1F2933] whitespace-nowrap shrink-0 transition-all duration-150 hover:border-[#4A6B5D] hover:text-[#4A6B5D] hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A6B5D]"
              >
                <Phone className="h-5 w-5 text-[#4A6B5D]" aria-hidden="true" />
                <span className="tabular-nums">Call {TRACKING_PHONE}</span>
              </a>
            </div>
          </div>

          {/* Right Column: Elevated Framed Architectural Interior */}
          <motion.div
            initial={{ opacity: 0.92, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <div className="relative overflow-hidden rounded-2xl border border-[#DDD5C8] bg-white p-3 shadow-[0_28px_64px_-24px_rgba(31,41,51,0.22)] sm:p-4">
              {!imageError ? (
                <img
                  src="/images/hero-central-vac-garage.jpeg"
                  alt="Garage-mounted whole-home central vacuum power unit cleanly piped into sealed PVC trunk lines for an Upper Cumberland residence"
                  onError={() => setImageError(true)}
                  className="w-full aspect-video object-cover rounded-xl"
                />
              ) : (
                <div className="flex aspect-video w-full flex-col items-center justify-center rounded-xl bg-[#ECE6DC] p-8 text-center">
                  <p className="font-display text-2xl text-[#1F2933]">
                    Whole-Home Central Vacuum Craftsmanship
                  </p>
                  <p className="mt-2 text-base text-[#3A4652]">
                    Cookeville · Crossville · Sparta · Baxter · Livingston
                  </p>
                </div>
              )}
              <div className="mt-3 rounded-xl bg-[#1E2B26] px-4 py-3.5 text-white sm:px-5">
                <p className="text-[15px] font-medium leading-snug text-[#EEF3F0]">
                  Quiet living rooms, zero recirculated dust — the high-suction power unit mounts cleanly in your garage or utility room.
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-Width High-Contrast Architectural Trust Strip */}
        <div className="mt-12 rounded-2xl bg-[#1E2B26] px-6 py-7 text-white shadow-[0_20px_48px_-24px_rgba(30,43,38,0.45)] sm:px-9 md:mt-16">
          <ul className="grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-8">
            {TRUST_ITEMS.map((item, idx) => (
              <li
                key={item.primary}
                className={`flex flex-col justify-center ${
                  idx > 0
                    ? "border-t border-white/15 pt-5 md:border-t-0 md:border-l md:pt-0 md:pl-8"
                    : ""
                }`}
              >
                <span className="font-display text-lg font-medium tracking-tight text-white sm:text-[1.15rem]">
                  {item.primary}
                </span>
                <span className="mt-1 text-[15px] text-[#CBD6D0]">
                  {item.secondary}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
