import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, MapPin } from "lucide-react";
import { SERVICE_LOCATIONS } from "../data/content";

interface ServiceAreaSectionProps {
  currentSlug?: string;
}

export default function ServiceAreaSection({
  currentSlug,
}: ServiceAreaSectionProps) {
  const featuredCities = SERVICE_LOCATIONS.filter(
    (area) => area.hasDedicatedRoute
  );
  const surroundingAreas = SERVICE_LOCATIONS.filter(
    (area) => !area.hasDedicatedRoute
  );

  return (
    <section
      id="service-area"
      className="border-b border-[#DDD5C8] bg-[#F5F1EB] py-20 md:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="text-[15px] font-semibold text-[#4A6B5D] sm:text-base">
              Regional Service Area
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold leading-[1.12] tracking-[-0.02em] text-[#1F2933] sm:text-4xl lg:text-[2.75rem]">
              Proudly Serving Homeowners &amp; Builders Across the Upper Cumberland
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base leading-[1.65] text-[#3A4652] sm:text-[17px]">
              Our installation and service team covers Putnam, Cumberland, White, Overton, and surrounding lakefront counties—bringing local workmanship directly to your driveway or jobsite.
            </p>
          </div>
        </div>

        {/* Tier 1: Primary Dedicated City Pages (Cookeville, Crossville, Sparta) */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {featuredCities.map((area) => {
            const isActive = currentSlug === area.slug;
            return (
              <Link
                key={area.slug}
                to={`/${area.slug}`}
                className={`group flex flex-col justify-between rounded-2xl border p-7 transition-all duration-200 hover:-translate-y-1 sm:p-8 ${
                  isActive
                    ? "border-[#4A6B5D] bg-[#E9F0EC] shadow-[0_16px_36px_-24px_rgba(74,107,93,0.45)]"
                    : "border-[#DDD5C8] bg-white shadow-[0_16px_38px_-26px_rgba(31,41,51,0.14)] hover:border-[#4A6B5D]"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-2xl font-semibold text-[#1F2933]">
                        {area.name}, TN
                      </h3>
                      <p className="mt-1 text-sm font-medium text-[#4A6B5D]">
                        {area.county}
                      </p>
                    </div>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5F1EB] text-[#4A6B5D] transition-colors group-hover:bg-[#4A6B5D] group-hover:text-white">
                      <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
                    </span>
                  </div>
                  <p className="mt-4 text-base leading-[1.6] text-[#3A4652]">
                    {area.summary}
                  </p>
                </div>
                <p className="mt-6 text-[15px] font-semibold text-[#4A6B5D]">
                  Explore {area.name} installation details
                </p>
              </Link>
            );
          })}
        </div>

        {/* Tier 2: Surrounding Towns & Lakefront Communities */}
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {surroundingAreas.map((area) => (
            <div
              key={area.slug}
              className="flex flex-col justify-between rounded-2xl border border-[#DDD5C8] bg-white/85 p-6"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-xl font-semibold text-[#1F2933]">
                    {area.name}
                  </h3>
                  <MapPin
                    className="mt-1 h-4 w-4 shrink-0 text-[#4A6B5D]"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-1 text-sm font-medium text-[#4A6B5D]">
                  {area.county}
                </p>
                <p className="mt-3 text-[15px] leading-[1.6] text-[#3A4652]">
                  {area.summary}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
