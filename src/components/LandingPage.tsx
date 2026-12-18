import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import HeroSection from "./HeroSection";
import CentralVacAssistant from "./CentralVacAssistant";
import BuyerSplitSection from "./BuyerSplitSection";
import ProjectSpotlightSection from "./ProjectSpotlightSection";
import BenefitsSection from "./BenefitsSection";
import ProcessSection from "./ProcessSection";
import ServiceAreaSection from "./ServiceAreaSection";
import FaqSection from "./FaqSection";
import EstimateFormSection from "./EstimateFormSection";
import Footer from "./Footer";
import MobileStickyBar from "./MobileStickyBar";
import type { ProjectType } from "../config/site";
import type { AssistantJobType } from "../lib/assistantTypes";

export default function LandingPage() {
  const location = useLocation();
  const [selectedProjectType, setSelectedProjectType] = useState<
    ProjectType | undefined
  >(undefined);
  const [assistantHighlightSignal, setAssistantHighlightSignal] = useState(0);
  const [assistantPresetJobType, setAssistantPresetJobType] =
    useState<AssistantJobType | null>(null);
  const [assistantPresetSignal, setAssistantPresetSignal] = useState(0);

  useEffect(() => {
    document.title =
      "Upper Cumberland Central Vac | Installations, Retrofits & Service";
  }, []);

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.replace("#", "");
      const target = document.getElementById(targetId);
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
        if (targetId === "central-vac-assistant") {
          setAssistantHighlightSignal((prev) => prev + 1);
        }
      }
    }
  }, [location.hash]);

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

      <main>
        {/* Block 1: Hero Section */}
        <HeroSection onRequestEstimate={scrollToAssistant} />

        {/* Inline On-Page AI Qualifying Agent (mounted directly below Hero) */}
        <CentralVacAssistant
          highlightSignal={assistantHighlightSignal}
          presetJobType={assistantPresetJobType}
          presetSignal={assistantPresetSignal}
        />

        {/* Block 2: Two-Path Buyer Split (Retrofit & Builder Framing Lane) */}
        <BuyerSplitSection onSelectPath={handleSelectBuyerPath} />

        {/* Block 3: Local Proof Anchor (Featured Project Spotlight) */}
        <ProjectSpotlightSection />

        {/* Block 4: Why Central Vac Over Portable Uprights + Hardwood Wall Inlet Proof */}
        <BenefitsSection />

        {/* Block 5: Simple 3-Step Process */}
        <ProcessSection />

        {/* Block 6: Regional Service Area & City Coverage */}
        <ServiceAreaSection />

        {/* Block 7: Top 5 Buyer FAQs */}
        <FaqSection />

        {/* Block 8: Zero-Leak Estimate Form */}
        <EstimateFormSection selectedProjectType={selectedProjectType} />
      </main>

      {/* Clean Footer */}
      <Footer />

      {/* Mobile-First Sticky Click-to-Call & Layout/Quote Bar (no floating chat bubble) */}
      <MobileStickyBar onEstimateClick={scrollToAssistant} />
    </div>
  );
}
