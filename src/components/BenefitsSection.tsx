import React from "react";
import { motion } from "motion/react";
import { CENTRAL_VAC_BENEFITS } from "../data/content";

export default function BenefitsSection() {
  return (
    <section
      id="why-central-vac"
      className="border-b border-[#DDD5C8] bg-[#F5F1EB] py-20 md:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Sticky Editorial Intro */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <p className="text-[15px] font-semibold text-[#4A6B5D] sm:text-base">
                Why Built-In Beats Portable Uprights
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold leading-[1.12] tracking-[-0.02em] text-[#1F2933] sm:text-4xl lg:text-[2.75rem]">
                Cleaner Air, Quieter Rooms, and Zero Heavy Lifting
              </h2>
              <p className="mt-5 text-lg leading-[1.65] text-[#3A4652]">
                A built-in whole-home central vacuum delivers ~3–5x stronger suction than typical uprights, moves the motor and fine dust out of your living space, and typically lasts 15–20+ years.
              </p>

              {/* Visual Proof: Clean Hardwood Wall Inlet */}
              <figure className="mt-8 overflow-hidden rounded-2xl border border-[#DDD5C8] bg-white p-3 shadow-[0_16px_40px_-28px_rgba(31,41,51,0.16)]">
                <img
                  src="/images/wall-inlet-hardwood.jpeg"
                  alt="Flush central vacuum wall inlet installed cleanly above hardwood floors in a finished Upper Cumberland home"
                  loading="lazy"
                  className="w-full aspect-video object-cover rounded-xl"
                />
                <figcaption className="px-2 pt-3 pb-1 text-sm leading-relaxed text-[#3A4652]">
                  Flush wall inlets blend cleanly above hardwood and trim—just plug in a lightweight hose and leave the heavy motor in the garage.
                </figcaption>
              </figure>
            </div>
          </div>

          {/* Right Expansive Editorial Benefit Cards */}
          <div className="space-y-6 lg:col-span-7">
            {CENTRAL_VAC_BENEFITS.map((benefit, index) => (
              <motion.article
                key={benefit.number}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.45,
                  delay: index * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="grid grid-cols-1 gap-4 rounded-2xl border border-[#DDD5C8] bg-white p-7 shadow-[0_16px_40px_-28px_rgba(31,41,51,0.14)] sm:grid-cols-12 sm:gap-6 sm:p-9"
              >
                <div className="sm:col-span-2">
                  <span className="font-display text-3xl font-semibold text-[#4A6B5D] tabular-nums sm:text-4xl">
                    {benefit.number}
                  </span>
                </div>
                <div className="sm:col-span-10">
                  <h3 className="font-display text-2xl font-semibold tracking-tight text-[#1F2933]">
                    {benefit.title}
                  </h3>
                  <p className="mt-3 text-base font-semibold leading-[1.6] text-[#1F2933] sm:text-[17px]">
                    {benefit.description}
                  </p>
                  <p className="mt-2.5 text-base leading-[1.65] text-[#3A4652]">
                    {benefit.detail}
                  </p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
