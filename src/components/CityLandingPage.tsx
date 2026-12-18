import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import Navbar from "./Navbar";
import HeroSection from "./HeroSection";
import CentralVacAssistant from "./CentralVacAssistant";
import BuyerSplitSection from "./BuyerSplitSection";
import ServiceAreaSection from "./ServiceAreaSection";
import FaqSection from "./FaqSection";
import EstimateFormSection from "./EstimateFormSection";
import Footer from "./Footer";
import MobileStickyBar from "./MobileStickyBar";
import { SERVICE_LOCATIONS } from "../data/content";
import {
  QUALIFIER_TOWNS,
  type ProjectType,
  type QualifierTown,
} from "../config/site";
import type { AssistantJobType } from "../lib/assistantTypes";

interface CityLandingPageProps {
  citySlug: string;
}

export default function CityLandingPage({ citySlug }: CityLandingPageProps) {
  const [selectedProjectType, setSelectedProjectType] = useState<
    ProjectType | undefined
  >(undefined);
  const [assistantHighlightSignal, setAssistantHighlightSignal] = useState(0);
  const [assistantPresetJobType, setAssistantPresetJobType] =
    useState<AssistantJobType | null>(null);
  const [assistantPresetSignal, setAssistantPresetSignal] = useState(0);

  const location =
    SERVICE_LOCATIONS.find((item) => item.slug === citySlug) ??
    SERVICE_LOCATIONS[0];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    document.title = `Central Vacuum Installation in ${location.name}, TN | Upper Cumberland Central Vac`;
  }, [location.name]);

  const scrollToAssistant = () => {
    const target = document.getElementById("central-vac-assistant");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    setAssistantHighlightSignal((prev) => prev + 1);
  };

  const handleSelectBuyerPath = (
    projectType: ProjectType,
    assistantJobType: "Retrofit" | "New Build"
  ) => {
    setSelectedProjectType(projectType);
    setAssistantPresetJobType(assistantJobType);
    setAssistantPresetSignal((prev) => prev + 1);
    scrollToAssistant();
  };

  return (
    <div className="min-h-screen bg-[#F5F1EB] text-[#1F2933]">
      <Navbar onEstimateClick={scrollToAssistant} />

      <div className="border-b border-[#DDD5C8] bg-[#EFEAE1]">
        <div className="mx-auto max-w-7xl px-5 py-3.5 sm:px-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-[15px] font-semibold text-[#4A6B5D] hover:underline underline-offset-4"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Upper Cumberland Overview</span>
          </Link>
        </div>
      </div>

      <main>
        <HeroSection
          onRequestEstimate={scrollToAssistant}
          eyebrowOverride={`Serving ${location.name}, ${location.county} & Nearby Communities`}
          headlineOverride={`Whole-Home Central Vacuum Installation in ${location.name}, TN.`}
          subheadlineOverride={location.localNotes}
        />

        <CentralVacAssistant
          highlightSignal={assistantHighlightSignal}
          presetJobType={assistantPresetJobType}
          presetSignal={assistantPresetSignal}
          defaultTown={location.name}
        />

        <section className="border-b border-[#DDD5C8] bg-white py-14">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              <div className="border-t-2 border-[#4A6B5D] pt-5">
                <p className="text-sm font-semibold text-[#4A6B5D]">
                  Local Coverage
                </p>
                <p className="mt-2 font-display text-xl font-semibold text-[#1F2933]">
                  {location.name} &amp; {location.county}
                </p>
              </div>
              <div className="border-t border-[#DDD5C8] pt-5">
                <p className="text-sm font-semibold text-[#4A6B5D]">
                  Typical Projects
                </p>
                <p className="mt-2 font-display text-xl font-semibold text-[#1F2933]">
                  {location.typicalHomes}
                </p>
              </div>
              <div className="border-t border-[#DDD5C8] pt-5">
                <p className="text-sm font-semibold text-[#4A6B5D]">
                  Ongoing Support
                </p>
                <p className="mt-2 font-display text-xl font-semibold text-[#1F2933]">
                  Cookeville Team Since 1970
                </p>
              </div>
            </div>
          </div>
        </section>

        <BuyerSplitSection onSelectPath={handleSelectBuyerPath} />
        <ServiceAreaSection currentSlug={location.slug} />
        <FaqSection />
        <EstimateFormSection
          selectedProjectType={selectedProjectType}
          defaultTown={
            QUALIFIER_TOWNS.find((town) => town === location.name) as
              | QualifierTown
              | undefined
          }
        />
      </main>

      <Footer />
      <MobileStickyBar onEstimateClick={scrollToAssistant} />
    </div>
  );
}
