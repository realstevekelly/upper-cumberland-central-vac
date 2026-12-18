import React from "react";
import { motion } from "motion/react";
import { SPOTLIGHT_PHOTOS } from "../data/content";

export default function ProjectSpotlightSection() {
  return (
    <section
      id="recent-work"
      className="border-b border-[#DDD5C8] bg-white py-20 md:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="text-[15px] font-semibold text-[#4A6B5D] sm:text-base">
              Real Upper Cumberland Craftsmanship
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold leading-[1.12] tracking-[-0.02em] text-[#1F2933] sm:text-4xl lg:text-[2.75rem]">
              Whether It&apos;s 2 or 3 Inlets—or 20—We&apos;ve Got You Covered.
            </h2>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            <p className="text-[15px] font-medium text-[#3A4652] sm:text-base">
              Existing Retrofits · Custom New Builds · Hide-A-Hose &amp; VacPan
            </p>
          </div>
        </div>

        {/* 3-Photo Real Craftsmanship Gallery Grid */}
        <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-3">
          {SPOTLIGHT_PHOTOS.map((slot, index) => (
            <motion.figure
              key={slot.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.45,
                delay: index * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="flex flex-col overflow-hidden rounded-2xl border border-[#DDD5C8] bg-[#F5F1EB] p-3.5 transition-transform duration-200 hover:-translate-y-1 sm:p-4"
            >
              <img
                src={slot.imageSrc}
                alt={slot.imageAlt}
                loading="lazy"
                className="w-full aspect-video object-cover rounded-xl"
              />
              <div className="px-2 pt-4 pb-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display text-lg font-semibold text-[#1F2933]">
                    {slot.label}
                  </p>
                  <span className="shrink-0 rounded-full bg-[#E9F0EC] px-2.5 py-0.5 text-xs font-semibold text-[#385448]">
                    {slot.stage}
                  </span>
                </div>
                <figcaption className="mt-2 text-base leading-[1.6] text-[#3A4652]">
                  {slot.caption}
                </figcaption>
              </div>
            </motion.figure>
          ))}
        </div>

        {/* Concise Architectural Project Summary */}
        <div className="mt-10 rounded-2xl border border-[#DDD5C8] bg-[#F5F1EB] p-8 sm:p-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <h3 className="font-display text-2xl font-semibold tracking-tight text-[#1F2933] sm:text-[1.75rem]">
                Local Cookeville Vacuum Roots Dating Back to 1970
              </h3>
              <p className="mt-3.5 text-base leading-[1.7] text-[#3A4652] sm:text-[17px]">
                Our Cookeville team designs, installs, and services built-in central vacuum systems across the Upper Cumberland Plateau. Whether your existing home needs a 1-day retrofit, your custom build needs a 20+ inlet rough-in before drywall, or an older unit needs diagnostics and repair, we stand behind every system locally.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-6 border-t border-[#DDD5C8] pt-6 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
              <div>
                <p className="font-display text-3xl font-semibold text-[#1F2933] tabular-nums sm:text-4xl">
                  1 Day
                </p>
                <p className="mt-1.5 text-[15px] text-[#3A4652]">
                  Typical finished-home retrofit
                </p>
              </div>
              <div>
                <p className="font-display text-3xl font-semibold text-[#1F2933] tabular-nums sm:text-4xl">
                  15–20+ Yrs
                </p>
                <p className="mt-1.5 text-[15px] text-[#3A4652]">
                  Typical built-in system lifespan
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
