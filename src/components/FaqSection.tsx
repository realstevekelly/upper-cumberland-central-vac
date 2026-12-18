import React, { useState } from "react";
import { ChevronDown, Phone } from "lucide-react";
import { BUYER_FAQS } from "../data/content";
import { TRACKING_PHONE, TRACKING_PHONE_HREF } from "../config/site";

export default function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(BUYER_FAQS[0].id);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faq"
      className="border-b border-[#DDD5C8] bg-white py-20 md:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Column: Calm Editorial Intro + Direct Phone Option */}
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <p className="text-[15px] font-semibold text-[#4A6B5D] sm:text-base">
                Straightforward Answers
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold leading-[1.12] tracking-[-0.02em] text-[#1F2933] sm:text-4xl">
                Common Questions About Central Vacuum Installation
              </h2>
              <p className="mt-4 text-base leading-[1.65] text-[#3A4652] sm:text-[17px]">
                Clear, plain-English answers on pricing, existing-home retrofits, rough-in timing, and local long-term support.
              </p>

              <div className="mt-8 rounded-2xl border border-[#DDD5C8] bg-[#F5F1EB] p-6">
                <p className="text-[15px] font-medium text-[#3A4652]">
                  Have a specific question about your floor plan?
                </p>
                <a
                  href={TRACKING_PHONE_HREF}
                  className="mt-3 inline-flex items-center gap-2 font-display text-2xl font-semibold text-[#1F2933] tabular-nums transition-colors hover:text-[#4A6B5D]"
                >
                  <Phone className="h-5 w-5 text-[#4A6B5D]" aria-hidden="true" />
                  <span>{TRACKING_PHONE}</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Spacious High-Legibility Accordion Cards */}
          <div className="space-y-4 lg:col-span-8">
            {BUYER_FAQS.map((faq) => {
              const isOpen = openId === faq.id;
              const panelId = `faq-panel-${faq.id}`;
              const buttonId = `faq-button-${faq.id}`;

              return (
                <div
                  key={faq.id}
                  className={`rounded-2xl border transition-colors duration-150 ${
                    isOpen
                      ? "border-[#4A6B5D]/45 bg-[#FAF8F5]"
                      : "border-[#DDD5C8] bg-white hover:border-[#C5BCB0]"
                  }`}
                >
                  <h3>
                    <button
                      id={buttonId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleItem(faq.id)}
                      className="flex w-full min-h-[68px] items-center justify-between gap-6 px-6 py-5 text-left text-lg font-semibold leading-snug text-[#1F2933] transition-colors hover:text-[#4A6B5D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A6B5D] cursor-pointer sm:px-7 sm:text-xl"
                    >
                      <span>{faq.question}</span>
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                          isOpen
                            ? "bg-[#4A6B5D] text-white"
                            : "bg-[#F5F1EB] text-[#4A6B5D]"
                        }`}
                        aria-hidden="true"
                      >
                        <ChevronDown
                          className={`h-5 w-5 transition-transform duration-200 ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </span>
                    </button>
                  </h3>
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    hidden={!isOpen}
                    className="px-6 pb-6 text-base leading-[1.7] text-[#3A4652] sm:px-7 sm:text-[17px]"
                  >
                    <div className="border-t border-[#E5DFD5] pt-4">
                      {faq.answer}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
