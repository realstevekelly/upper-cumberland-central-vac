import React from "react";
import { motion } from "motion/react";
import { PROCESS_STEPS } from "../data/content";

export default function ProcessSection() {
  return (
    <section
      id="process"
      className="border-b border-[#DDD5C8] bg-white py-20 md:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-3xl">
          <p className="text-[15px] font-semibold text-[#4A6B5D] sm:text-base">
            How Installation Works
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold leading-[1.12] tracking-[-0.02em] text-[#1F2933] sm:text-4xl lg:text-[2.75rem]">
            Three Clear Steps From Quote to Clean
          </h2>
        </div>

        <ol className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-10">
          {PROCESS_STEPS.map((item, idx) => (
            <motion.li
              key={item.step}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.45,
                delay: idx * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
              className={`flex flex-col rounded-2xl border p-8 sm:p-9 ${
                idx === 0
                  ? "border-[#4A6B5D]/40 bg-[#F5F1EB]"
                  : "border-[#DDD5C8] bg-[#FAF8F5]"
              }`}
            >
              <div className="flex items-center justify-between border-b border-[#DDD5C8] pb-4">
                <span className="text-base font-semibold text-[#4A6B5D] tabular-nums">
                  {item.step}
                </span>
                <span className="font-display text-2xl font-semibold text-[#1F2933]/35 tabular-nums">
                  0{idx + 1}
                </span>
              </div>
              <h3 className="mt-6 font-display text-2xl font-semibold tracking-tight text-[#1F2933]">
                {item.title}
              </h3>
              <p className="mt-3.5 text-base leading-[1.65] text-[#3A4652] sm:text-[17px]">
                {item.description}
              </p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
